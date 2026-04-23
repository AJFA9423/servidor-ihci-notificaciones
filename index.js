const express = require('express');
const admin = require('firebase-admin');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Aquí le decimos al servidor que lea tu llave de Firebase
// (Render nos va a dar una forma segura de meter esta llave sin mostrarla en el código)
const serviceAccount = JSON.parse(process.env.FIREBASE_CREDENTIALS);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

// Esta es la "puerta" que la tablet del maestro va a tocar
app.post('/enviar-notificacion', async (req, res) => {
  const { canal, titulo, mensaje } = req.body;

  if (!canal || !titulo || !mensaje) {
    return res.status(400).send('Faltan datos (canal, titulo o mensaje)');
  }

  const payload = {
    notification: {
      title: titulo,
      body: mensaje
    },
    topic: canal
  };

  try {
    const response = await admin.messaging().send(payload);
    console.log('Notificación enviada con éxito:', response);
    res.status(200).send({ success: true, response });
  } catch (error) {
    console.error('Error al enviar la notificación:', error);
    res.status(500).send({ success: false, error: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor IHCI corriendo en el puerto ${PORT}`);
});