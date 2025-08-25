const express = require('express');
const mongoose = require('mongoose');
const ShortId = require('shortid');
const path = require('path');

const app = express();

// Configuración
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));

// Conexión a MongoDB
mongoose.connect('mongodb://localhost:27017/urlShortener', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

// Modelo de URL
const Url = require('./models/Url');

// Rutas
app.get('/', async (req, res) => {
  const urls = await Url.find();
  res.render('index', { urls });
});

app.post('/acortar', async (req, res) => {
  try {
    const { urlOriginal } = req.body;
    
    // Validación básica
    if (!urlOriginal) {
      return res.status(400).send('URL es requerida');
    }

    // Verificar si la URL ya existe
    const existeUrl = await Url.findOne({ urlOriginal });
    if (existeUrl) {
      return res.render('resultado', { 
        urlAcortada: `http://localhost:3000/${existeUrl.urlAcortada}`,
        urlOriginal: existeUrl.urlOriginal
      });
    }

    // Crear nueva URL acortada
    const urlAcortada = ShortId.generate();
    const nuevaUrl = new Url({
      urlOriginal,
      urlAcortada: urlAcortada, // Nota: asegúrate que coincide con el modelo
      clicks: 0
    });

    await nuevaUrl.save();
    
    // Renderizar con la URL completa
    res.render('resultado', { 
      urlAcortada: `http://localhost:3000/${urlAcortada}`,
      urlOriginal: urlOriginal
    });
    
  } catch (error) {
    console.error('Error al acortar URL:', error);
    res.status(500).send('Error interno del servidor');
  }
});

app.get('/:urlAcortada', async (req, res) => {
  const { urlAcortada } = req.params;
  
  try {
    const url = await Url.findOne({ urlAcortada });
    if (!url) return res.sendStatus(404);

    url.clicks++;
    await url.save();

    res.redirect(url.urlOriginal);
  } catch (error) {
    res.sendStatus(500);
  }
});

// Iniciar servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});