/**
 * CARPINTERÍA DE ALUMINIOS — API Serverless (Vercel)
 * Guarda leads en Google Sheets vía Apps Script
 * 
 * CONFIGURACIÓN:
 * 1. Despliega code.gs como Web App en Google Apps Script
 * 2. Copia la URL del despliegue
 * 3. En Vercel > Settings > Environment Variables, agrega:
 *    APPS_SCRIPT_URL = https://script.google.com/macros/s/AKfycbyAuL1ZJqMAdooRH9S-XJgaVJ1GDnllBLbcW3NkI6Kwn_yPjf7GrfkWJdIC9Xygdwo3fQ/exec
 */

export default async function handler(req, res) {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Metodo no permitido' });
  }

  try {
    const { nombre, telefono, distrito, tipoProyecto, mensaje, fuente, urlOrigen } = req.body;

    if (!nombre || !telefono) {
      return res.status(400).json({ success: false, message: 'Nombre y telefono son obligatorios' });
    }

    const appsScriptUrl = process.env.APPS_SCRIPT_URL;

    if (!appsScriptUrl) {
      // Modo demo — no hay Apps Script configurado
      console.log('Lead recibido (modo demo):', { nombre, telefono, distrito, tipoProyecto, mensaje });
      return res.status(200).json({
        success: true,
        message: 'Lead recibido (configura APPS_SCRIPT_URL en Vercel)',
        mode: 'demo'
      });
    }

    // Enviar a Google Sheets vía Apps Script
    const response = await fetch(appsScriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre,
        telefono,
        distrito: distrito || '',
        tipoProyecto: tipoProyecto || '',
        mensaje: mensaje || '',
        fuente: fuente || 'Formulario Web',
        estado: 'Nuevo',
        urlOrigen: urlOrigen || '',
        ip: req.headers['x-forwarded-for'] || req.socket?.remoteAddress || ''
      })
    });

    const result = await response.json();

    if (result.success) {
      return res.status(200).json({ success: true, message: 'Lead guardado en Google Sheets' });
    } else {
      return res.status(500).json({ success: false, message: 'Error al guardar en Sheets' });
    }

  } catch (error) {
    console.error('Error:', error);
    return res.status(500).json({ success: false, message: 'Error interno del servidor' });
  }
}
