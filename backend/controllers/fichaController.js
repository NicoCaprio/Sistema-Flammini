const db = require('../db/connection');

/**
 * Calcula la edad exacta basándose en la fecha de nacimiento y la fecha de contratación.
 */
function calcularEdadExacta(fechaNacimientoStr, fechaContratacionStr) {
  if (!fechaNacimientoStr || !fechaContratacionStr) return "";

  const nacimiento = new Date(fechaNacimientoStr);
  const contratacion = new Date(fechaContratacionStr);

  if (isNaN(nacimiento.getTime()) || isNaN(contratacion.getTime())) return "";

  let years = contratacion.getFullYear() - nacimiento.getFullYear();
  let months = contratacion.getMonth() - nacimiento.getMonth();
  let days = contratacion.getDate() - nacimiento.getDate();

  if (days < 0) {
    months--;
    const ultimoDiaMesAnterior = new Date(contratacion.getFullYear(), contratacion.getMonth(), 0).getDate();
    days += ultimoDiaMesAnterior;
  }

  if (months < 0) {
    years--;
    months += 12;
  }

  return years.toString();
}

// Crear una nueva ficha
exports.crearFicha = (req, res) => {
  try {
    const datos = req.body;
    console.log("Datos recibidos para crear ficha:", datos.fallecido_apellidos, datos.fallecido_nombres);

    // 1. Calcular edad exacta si hay fecha de nacimiento
    const edadCalculada = calcularEdadExacta(datos.fallecido_fecha_nacimiento, datos.fecha_contratacion);

    // 2. Obtener y actualizar el número de ficha incremental
    db.get("SELECT value FROM config WHERE key = 'last_ficha_number'", (err, row) => {
      if (err) {
        console.error("Error al obtener config:", err.message);
        return res.status(500).json({ error: "Error interno al obtener número de ficha", details: err.message });
      }

      if (!row) {
        console.error("No se encontró 'last_ficha_number' en config");
        return res.status(500).json({ error: "Configuración de número de ficha no encontrada" });
      }

      const nuevoNumeroFicha = parseInt(row.value) + 1;
      console.log("Nuevo número de ficha generado:", nuevoNumeroFicha);

      // 3. Insertar la ficha
      const sql = `INSERT INTO fichas (
        numero_ficha, fecha_contratacion, numero_beneficio, mutual,
        fallecido_nombres, fallecido_apellidos, fallecido_dni_tipo, fallecido_dni_numero,
        fallecido_fecha_nacimiento, fallecido_edad_calculada, fallecido_nacionalidad,
        fallecido_estado_civil, fallecido_sexo, fallecido_lugar_nacimiento,
        fallecido_domicilio, fallecido_domicilio_nro, fallecido_localidad, fallecido_provincia, fallecido_ocupacion,
        fallecido_padre_nombre, fallecido_madre_nombre,
        fallecido_conyuge_nombre, fallecido_conyuge_dni_tipo, fallecido_conyuge_dni_numero,
        fallecido_reparticion, fallecido_legajo,
        conforme_nombres, conforme_apellidos, conforme_dni_tipo, conforme_dni_numero,
        conforme_parentesco, conforme_domicilio, conforme_domicilio_nro, conforme_localidad, conforme_telefono_1,
        conforme_telefono_2, conforme_email, conforme_ocupacion,
        conforme_reparticion, conforme_legajo,
        fallecimiento_fecha, fallecimiento_hora, fallecimiento_lugar, fallecimiento_lugar_nro,
        fallecimiento_localidad, fallecimiento_provincia,
        fallecimiento_sala, fallecimiento_medico,
        cementerio_nombre, cementerio_fecha_hora_entierro, cementerio_tipo_servicio,
        cementerio_nro, cementerio_folio, cementerio_tomo, cementerio_seccion,
        cementerio_murete, cementerio_sepultura, cementerio_cuerpo, cementerio_nicho,
        empresa_carroza, empresa_furgon, empresa_remis_acompanamiento, empresa_detalles_florales
      ) VALUES (${Array(63).fill('?').join(',')})`;

      const params = [
        nuevoNumeroFicha, datos.fecha_contratacion, datos.numero_beneficio, datos.mutual,
        datos.fallecido_nombres, datos.fallecido_apellidos, datos.fallecido_dni_tipo, datos.fallecido_dni_numero,
        datos.fallecido_fecha_nacimiento, edadCalculada, datos.fallecido_nacionalidad,
        datos.fallecido_estado_civil, datos.fallecido_sexo, datos.fallecido_lugar_nacimiento,
        datos.fallecido_domicilio, datos.fallecido_domicilio_nro, datos.fallecido_localidad, datos.fallecido_provincia, datos.fallecido_ocupacion,
        datos.fallecido_padre_nombre, datos.fallecido_madre_nombre,
        datos.fallecido_conyuge_nombre, datos.fallecido_conyuge_dni_tipo, datos.fallecido_conyuge_dni_numero,
        datos.fallecido_reparticion, datos.fallecido_legajo,
        datos.conforme_nombres, datos.conforme_apellidos, datos.conforme_dni_tipo, datos.conforme_dni_numero,
        datos.conforme_parentesco, datos.conforme_domicilio, datos.conforme_domicilio_nro, datos.conforme_localidad, datos.conforme_telefono_1,
        datos.conforme_telefono_2, datos.conforme_email, datos.conforme_ocupacion,
        datos.conforme_reparticion, datos.conforme_legajo,
        datos.fallecimiento_fecha, datos.fallecimiento_hora, datos.fallecimiento_lugar, datos.fallecimiento_lugar_nro,
        datos.fallecimiento_localidad, datos.fallecimiento_provincia,
        datos.fallecimiento_sala, datos.fallecimiento_medico,
        datos.cementerio_nombre, datos.cementerio_fecha_hora_entierro, datos.cementerio_tipo_servicio,
        datos.cementerio_nro, datos.cementerio_folio, datos.cementerio_tomo, datos.cementerio_seccion,
        datos.cementerio_murete, datos.cementerio_sepultura, datos.cementerio_cuerpo, datos.cementerio_nicho,
        datos.empresa_carroza, datos.empresa_furgon, datos.empresa_remis_acompanamiento, datos.empresa_detalles_florales
      ];

      db.run(sql, params, function(err) {
        if (err) {
          console.error("ERROR SQLITE AL INSERTAR FICHA:", err.message);
          return res.status(500).json({ 
            error: "Error al guardar los datos", 
            details: err.message 
          });
        }

        // 4. Actualizar el contador en la tabla config
        db.run("UPDATE config SET value = ? WHERE key = 'last_ficha_number'", [nuevoNumeroFicha], (err) => {
          if (err) console.error("Error actualizando contador:", err.message);
          
          res.status(201).json({
            message: "Ficha creada con éxito",
            id: this.lastID,
            numero_ficha: nuevoNumeroFicha,
            edad_calculada: edadCalculada
          });
        });
      });
    });
  } catch (error) {
    console.error("ERROR CRITICO EN crearFicha:", error.message);
    res.status(500).json({ error: "Error critico en el servidor", details: error.message });
  }
};

// Buscar fichas (Live Search)
exports.buscarFichas = (req, res) => {
  const { query } = req.query;
  if (!query) return res.json([]);

  const search = `%${query}%`;
  const sql = `SELECT * FROM fichas 
               WHERE fallecido_nombres LIKE ? 
               OR fallecido_apellidos LIKE ? 
               OR numero_ficha LIKE ? 
               OR fallecido_dni_numero LIKE ?
               LIMIT 20`;

  db.all(sql, [search, search, search, search], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
};

// Obtener una ficha por ID
exports.getFichaById = (req, res) => {
  const { id } = req.params;
  db.get("SELECT * FROM fichas WHERE id = ?", [id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ message: "Ficha no encontrada" });
    res.json(row);
  });
};

// Eliminar ficha (Físico)
exports.eliminarFicha = (req, res) => {
  const { id } = req.params;
  db.run("DELETE FROM fichas WHERE id = ?", [id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Ficha eliminada correctamente" });
  });
};
