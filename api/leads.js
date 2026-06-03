export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ success: false, message: 'Metodo no permitido' });

  try {
    const { nombre, telefono, distrito, tipoProyecto, mensaje, fuente, urlOrigen } = req.body;

    if (!nombre || !telefono) {
      return res.status(400).json({ success: false, message: 'Nombre y telefono son obligatorios' });
    }

    const appsScriptUrl = process.env.APPS_SCRIPT_URL;

    if (!appsScriptUrl) {
      console.log('Lead (demo):', { nombre, telefono, distrito, tipoProyecto });
      return res.status(200).json({ success: true, message: 'Lead recibido (modo demo - configura APPS_SCRIPT_URL)', mode: 'demo' });
    }

    const response = await fetch(appsScriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre, telefono,
        distrito: distrito || '',
        tipoProyecto: tipoProyecto || '',
        mensaje: mensaje || '',
        fuente: fuente || 'Formulario Web',
        estado: 'Nuevo',
        urlOrigen: urlOrigen || '',
        ip: req.headers['x-forwarded-for'] || ''
      })
    });

    const result = await response.json();
    return res.status(200).json(result.success ? { success: true, message: 'Lead guardado en Google Sheets' } : { success: false, message: 'Error al guardar en Sheets' });

  } catch (error) {
    console.error('Error:', error);
    return res.status(500).json({ success: false, message: 'Error interno' });
  }
}
