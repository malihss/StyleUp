// Serveur de l'API REST StyleUp : json-server + json-server-auth (JWT),
// avec une protection supplémentaire sur les modifications.
//
// Pourquoi ce fichier ? json-server-auth a une faille : pour un PUT (remplacement complet),
// il vérifie seulement le `userId` envoyé dans la requête, pas le vrai propriétaire.
// N'importe quel utilisateur connecté pouvait donc écraser (et voler) l'annonce ou le compte
// d'un autre en envoyant son propre userId. Avec PATCH, un vendeur pouvait aussi « donner »
// son annonce à quelqu'un d'autre en changeant le userId.
//
// Correctif : avant les contrôles de json-server-auth, on remplace le `userId` de la requête
// par celui du vrai propriétaire. Seul le propriétaire passe alors le contrôle, et le
// propriétaire d'une ressource ne peut plus être changé.

const jsonServer = require('json-server');
const auth = require('json-server-auth');
const jwt = require('jsonwebtoken');
const { JWT_SECRET_KEY } = require('json-server-auth/dist/constants');
const { findImageSource, getUkProduct, getUkProducts, withThumbnail } = require('./channel3');
const { getThumbnail } = require('./imageProxy');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';

const app = jsonServer.create();
const router = jsonServer.router('db.json');
app.db = router.db; // obligatoire pour json-server-auth

// Ressources protégées -> comment trouver le propriétaire d'un élément.
const OWNER_OF = {
  users: (entity) => entity.id,
  products: (entity) => entity.userId,
};

function lockOwner(req, res, next) {
  const match = req.path.match(/^\/(?:[0-6]{3}\/)?(\w+)\/([^/]+)$/);
  if ((req.method === 'PUT' || req.method === 'PATCH') && match && OWNER_OF[match[1]] && req.body) {
    const [, resource, rawId] = match;
    const id = Number.isNaN(Number(rawId)) ? rawId : Number(rawId);
    const entity = router.db.get(resource).find({ id }).value();
    if (entity) {
      req.body.userId = OWNER_OF[resource](entity);
    }
  }
  next();
}

// Boutique UK (Channel3) : réservée aux utilisateurs connectés, pour protéger les crédits.
function requireUser(req, res, next) {
  const token = (req.headers.authorization || '').replace(/^Bearer /, '');
  try {
    jwt.verify(token, JWT_SECRET_KEY);
    next();
  } catch {
    res.status(401).jsonp('Connexion requise');
  }
}

async function sendShop(res, loader) {
  try {
    res.json(await loader());
  } catch (error) {
    res.status(error.status || 502).jsonp(error.message);
  }
}

app.use(jsonServer.defaults()); // logs, CORS
app.get('/shop/products', requireUser, (req, res) =>
  sendShop(res, async () => (await getUkProducts()).map(withThumbnail)),
);
app.get('/shop/products/:id', requireUser, (req, res) =>
  sendShop(res, async () => withThumbnail(await getUkProduct(req.params.id))),
);
// Miniature JPEG d'un article de la Boutique UK (pas de token : une balise <Image> n'en envoie pas).
app.get('/shop/image/:id', async (req, res) => {
  const source = findImageSource(req.params.id);
  if (!source) return res.status(404).end();
  try {
    const jpeg = await getThumbnail(source);
    res.set({ 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=604800' }).send(jpeg);
  } catch {
    res.status(502).end(); // photo d'origine introuvable : l'app affiche l'image de remplacement
  }
});
app.use(jsonServer.bodyParser);
app.use(lockOwner);
app.use(jsonServer.rewriter(require('./routes.json'))); // /users -> /600/users, /products -> /640/products
app.use(auth);
app.use(router);

app.listen(PORT, HOST, () => {
  console.log(`API StyleUp : http://${HOST}:${PORT}`);
});
