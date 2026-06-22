# RecipesAPI 🍳

API REST para gestión de recetas de cocina construida con Node.js, Express y MongoDB.

## Tecnologías

- Node.js + Express
- MongoDB Atlas + Mongoose
- JWT para autenticación
- bcrypt para encriptación de contraseñas
- Cloudinary para gestión de imágenes
- Multer para subida de ficheros

## Instalación

1. Clona el repositorio
2. Ejecuta `npm install`
3. Crea un archivo `.env` con las variables de entorno (ver sección Variables de entorno)
4. Ejecuta `npm run dev`

## Variables de entorno

```
PORT=3000
DB_URL=tu_url_de_mongodb_atlas
JWT_SECRET=tu_clave_secreta
CLOUDINARY_CLOUD_NAME=tu_cloud_name
CLOUDINARY_API_KEY=tu_api_key
CLOUDINARY_API_SECRET=tu_api_secret
```

## Scripts

- `npm run dev` — Arranca el servidor en modo desarrollo con nodemon
- `npm run start` — Arranca el servidor en producción
- `npm run seed` — Carga las recetas de ejemplo en la base de datos

## Estructura del proyecto

```
src/
├── config/
│   ├── db.js
│   └── cloudinary.js
├── models/
│   ├── user.model.js
│   └── recipe.model.js
├── controllers/
│   ├── users.controllers.js
│   └── recipes.controllers.js
├── routes/
│   ├── users.routes.js
│   └── recipes.routes.js
├── middlewares/
│   ├── auth.middleware.js
│   └── file.middleware.js
└── utils/
    ├── token.js
    ├── cloudinary.util.js
    └── seeds/
        └── recipes.seed.js
```

## Modelos

### User

| Campo | Tipo | Descripción |
|-------|------|-------------|
| name | String | Nombre del usuario |
| email | String | Email único |
| password | String | Contraseña encriptada con bcrypt |
| role | String | `user` o `admin` (por defecto `user`) |
| imgUrl | String | URL de la imagen en Cloudinary |
| imgId | String | ID de la imagen en Cloudinary |
| recipes | [ObjectId] | Array de recetas favoritas (ref: Recipe) |

### Recipe

| Campo | Tipo | Descripción |
|-------|------|-------------|
| title | String | Título de la receta |
| description | String | Descripción |
| ingredients | [String] | Lista de ingredientes |
| category | String | `Entrante`, `Principal`, `Postre`, `Bebida` o `Snack` |
| duration | Number | Duración en minutos |
| imgUrl | String | URL de la imagen en Cloudinary |
| imgId | String | ID de la imagen en Cloudinary |

## Roles

- **user** — Se asigna automáticamente al registrarse. Puede ver recetas, añadirlas a favoritos y eliminar su propia cuenta.
- **admin** — Se asigna manualmente desde MongoDB Atlas. Puede crear, editar y eliminar recetas, y cambiar el rol de cualquier usuario.

## Endpoints

### Usuarios

#### POST /api/users/register

Registro de nuevo usuario. Requiere imagen. Público.

Body (multipart/form-data):

```json
{
  "name": "Juan Carlos",
  "email": "juancarlos@test.com",
  "password": "12345678",
  "img": "archivo de imagen"
}
```

Respuesta 201:

```json
{
  "_id": "6a39a386436f6ce081d972f9",
  "name": "Juan Carlos",
  "email": "juancarlos@test.com",
  "password": "$2b$10$NWM4kFhXbRsa...",
  "role": "user",
  "recipes": [],
  "imgUrl": "https://res.cloudinary.com/.../image.jpg",
  "imgId": "RecipesAPI/imagen",
  "createdAt": "2026-06-22T21:05:10.029Z",
  "updatedAt": "2026-06-22T21:05:10.029Z"
}
```

---

#### POST /api/users/login

Login de usuario. Devuelve un token JWT. Público.

Body (JSON):

```json
{
  "email": "juancarlos@test.com",
  "password": "12345678"
}
```

Respuesta 200:

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

#### GET /api/users/:id

Obtiene el perfil del usuario con sus recetas favoritas populadas. Requiere token.

Header:

```
Authorization: Bearer <token>
```

Respuesta 200:

```json
{
  "_id": "6a39a386436f6ce081d972f9",
  "name": "Juan Carlos",
  "email": "juancarlos@test.com",
  "role": "admin",
  "recipes": [
    {
      "_id": "6a39a510436f6ce081d972fa",
      "title": "Paella marinera",
      "description": "Paella con mariscos frescos",
      "category": "Principal",
      "duration": 50,
      "imgUrl": "https://res.cloudinary.com/.../image.jpg"
    }
  ],
  "imgUrl": "https://res.cloudinary.com/.../image.jpg"
}
```

---

#### DELETE /api/users/:id

Elimina un usuario y su imagen de Cloudinary. Un usuario solo puede eliminarse a sí mismo. Un admin puede eliminar cualquier usuario. Requiere token.

Header:

```
Authorization: Bearer <token>
```

Respuesta 200:

```json
{
  "mensaje": "Usuario eliminado correctamente"
}
```

---

#### PATCH /api/users/:id/role

Cambia el rol de un usuario. Solo admin. Requiere token.

Header:

```
Authorization: Bearer <token>
```

Body (JSON):

```json
{
  "role": "admin"
}
```

Respuesta 200:

```json
{
  "_id": "6a39a386436f6ce081d972f9",
  "name": "Juan Carlos",
  "role": "admin"
}
```

---

#### POST /api/users/:id/recipes

Añade una receta a los favoritos del usuario. Evita duplicados. Requiere token.

Header:

```
Authorization: Bearer <token>
```

Body (JSON):

```json
{
  "recipeId": "6a39a510436f6ce081d972fa"
}
```

Respuesta 200:

```json
{
  "_id": "6a39a386436f6ce081d972f9",
  "name": "Juan Carlos",
  "recipes": ["6a39a510436f6ce081d972fa"]
}
```

---

### Recetas

#### GET /api/recipes

Devuelve todas las recetas. Público.

Respuesta 200:

```json
[
  {
    "_id": "6a39a1f7a37328e9430103a0",
    "title": "Gazpacho andaluz",
    "description": "Sopa fría de tomate típica del sur de España",
    "ingredients": ["tomate", "pepino", "pimiento", "ajo", "aceite de oliva", "vinagre", "sal"],
    "category": "Entrante",
    "duration": 15
  }
]
```

---

#### GET /api/recipes/:id

Devuelve una receta por su ID. Público.

Respuesta 200:

```json
{
  "_id": "6a39a1f7a37328e9430103a0",
  "title": "Gazpacho andaluz",
  "description": "Sopa fría de tomate típica del sur de España",
  "ingredients": ["tomate", "pepino", "pimiento", "ajo", "aceite de oliva", "vinagre", "sal"],
  "category": "Entrante",
  "duration": 15
}
```

---

#### POST /api/recipes

Crea una nueva receta. Solo admin. Requiere token e imagen.

Header:

```
Authorization: Bearer <token>
```

Body (multipart/form-data):

```json
{
  "title": "Paella marinera",
  "description": "Paella con mariscos frescos",
  "ingredients": "arroz, gambas, mejillones",
  "category": "Principal",
  "duration": 50,
  "img": "archivo de imagen"
}
```

Respuesta 201:

```json
{
  "_id": "6a39a510436f6ce081d972fa",
  "title": "Paella marinera",
  "imgUrl": "https://res.cloudinary.com/.../image.jpg",
  "createdAt": "2026-06-22T21:11:44.523Z"
}
```

---

#### PUT /api/recipes/:id

Actualiza una receta existente. Solo admin. Requiere token.

Header:

```
Authorization: Bearer <token>
```

Body (multipart/form-data) con los campos a actualizar. Si se incluye `img`, se reemplaza la imagen anterior en Cloudinary.

Respuesta 200: devuelve la receta actualizada.

---

#### DELETE /api/recipes/:id

Elimina una receta y su imagen de Cloudinary. Solo admin. Requiere token.

Header:

```
Authorization: Bearer <token>
```

Respuesta 200:

```json
{
  "mensaje": "Receta eliminada correctamente"
}
```

---

## Seguridad

- Las contraseñas nunca se almacenan en texto plano, siempre se encriptan con bcrypt
- El archivo `.env` contiene las claves sensibles y no se sube al repositorio
- Las rutas protegidas requieren token JWT válido en la cabecera `Authorization`
- Los roles controlan el acceso a cada endpoint
- Al eliminar un usuario o receta, su imagen se borra automáticamente de Cloudinary
