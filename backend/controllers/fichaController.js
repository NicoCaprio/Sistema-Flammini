const db = require('../db/connection');

/**
 * Calcula la edad exacta basándose en la fecha/hora de nacimiento y la fecha/hora de fallecimiento.
 */
function calcularEdadExacta(fechaNacimientoStr, horaNacimientoStr, fechaFallecimientoStr, horaFallecimientoStr) {
  if (!fechaNacimientoStr || !fechaFallecimientoStr) return "";

  const nacimiento = new Date(`${fechaNacimientoStr}T${horaNacimientoStr || '00:00'}`);
  const fallecimiento = new Date(`${fechaFallecimientoStr}T${horaFallecimientoStr || '00:00'}`);

  if (isNaN(nacimiento.getTime()) || isNaN(fallecimiento.getTime())) return "";

  const diffMs = fallecimiento - nacimiento;
  if (diffMs < 0) return "0 horas";

  const diffHrs = diffMs / (1000 * 60 * 60);
  const diffDays = diffMs / (1000 * 60 * 60 * 24);

  // 1. Menos de 24 horas REALES
  if (diffHrs < 24) {
    const horas = Math.floor(diffHrs);
    return `${horas} ${horas === 1 ? 'hora' : 'horas'}`;
  }

  // 2. Menos de 1 mes (aprox 30 días)
  if (diffDays < 30) {
    const dias = Math.floor(diffDays);
    return `${dias} ${dias === 1 ? 'día' : 'días'}`;
  }

  // 3. Si no llega a 1 año de vida
  let years = fallecimiento.getFullYear() - nacimiento.getFullYear();
  let months = fallecimiento.getMonth() - nacimiento.getMonth();
  let days = fallecimiento.getDate() - nacimiento.getDate();

  if (days < 0) {
    months--;
    const ultimoDiaMesAnterior = new Date(fallecimiento.getFullYear(), fallecimiento.getMonth(), 0).getDate();
    days += ultimoDiaMesAnterior;
  }

  if (months < 0) {
    years--;
    months += 12;
  }

  if (years < 1) {
    const totalMonths = (years * 12) + months;
    return `${totalMonths} ${totalMonths === 1 ? 'mes' : 'meses'}`;
  }

  // 4. Si llega a 1 año o más
  return `${years} ${years === 1 ? 'año' : 'años'}`;
}

// Crear una nueva ficha
exports.crearFicha = (req, res) => {
  try {
    const datos = req.body;
    console.log("Datos recibidos para crear ficha:", datos.fallecido_apellidos, datos.fallecido_nombres);

    // 1. Calcular edad exacta
    const edadCalculada = calcularEdadExacta(
      datos.fallecido_fecha_nacimiento, 
      datos.fallecido_hora_nacimiento, 
      datos.fallecimiento_fecha, 
      datos.fallecimiento_hora
    );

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
        numero_ficha, fecha_contratacion, mutual,
        fallecido_nombres, fallecido_apellidos, fallecido_dni_tipo, fallecido_dni_numero,
        fallecido_fecha_nacimiento, fallecido_hora_nacimiento, fallecido_edad_calculada, fallecido_nacionalidad,
        fallecido_estado_civil, fallecido_genero,
        fallecido_domicilio, fallecido_domicilio_nro, fallecido_localidad, fallecido_provincia, fallecido_ocupacion,
        fallecido_padre_nombre, fallecido_madre_nombre,
        fallecido_conyuge_nombre, fallecido_conyuge_dni_tipo, fallecido_conyuge_dni_numero,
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
      ) VALUES (${Array(60).fill('?').join(',')})`;

      const params = [
        nuevoNumeroFicha, datos.fecha_contratacion, datos.mutual,
        datos.fallecido_nombres, datos.fallecido_apellidos, datos.fallecido_dni_tipo, datos.fallecido_dni_numero,
        datos.fallecido_fecha_nacimiento, datos.fallecido_hora_nacimiento, edadCalculada, datos.fallecido_nacionalidad,
        datos.fallecido_estado_civil, datos.fallecido_genero,
        datos.fallecido_domicilio, datos.fallecido_domicilio_nro, datos.fallecido_localidad, datos.fallecido_provincia, datos.fallecido_ocupacion,
        datos.fallecido_padre_nombre, datos.fallecido_madre_nombre,
        datos.fallecido_conyuge_nombre, datos.fallecido_conyuge_dni_tipo, datos.fallecido_conyuge_dni_numero,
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

// Actualizar una ficha existente
exports.actualizarFicha = (req, res) => {
  try {
    const { id } = req.params;
    const datos = req.body;
    
    // 1. Recalcular edad
    const edadCalculada = calcularEdadExacta(
      datos.fallecido_fecha_nacimiento, 
      datos.fallecido_hora_nacimiento, 
      datos.fallecimiento_fecha, 
      datos.fallecimiento_hora
    );

    // 2. Sentencia SQL de actualización (59 campos de datos + 1 WHERE id = 60 placeholders)
    const sql = `UPDATE fichas SET 
      fecha_contratacion = ?, mutual = ?,
      fallecido_nombres = ?, fallecido_apellidos = ?, fallecido_dni_tipo = ?, fallecido_dni_numero = ?,
      fallecido_fecha_nacimiento = ?, fallecido_hora_nacimiento = ?, fallecido_edad_calculada = ?, fallecido_nacionalidad = ?,
      fallecido_estado_civil = ?, fallecido_genero = ?,
      fallecido_domicilio = ?, fallecido_domicilio_nro = ?, fallecido_localidad = ?, fallecido_provincia = ?, fallecido_ocupacion = ?,
      fallecido_padre_nombre = ?, fallecido_madre_nombre = ?,
      fallecido_conyuge_nombre = ?, fallecido_conyuge_dni_tipo = ?, fallecido_conyuge_dni_numero = ?,
      conforme_nombres = ?, conforme_apellidos = ?, conforme_dni_tipo = ?, conforme_dni_numero = ?,
      conforme_parentesco = ?, conforme_domicilio = ?, conforme_domicilio_nro = ?, conforme_localidad = ?, conforme_telefono_1 = ?,
      conforme_telefono_2 = ?, conforme_email = ?, conforme_ocupacion = ?,
      conforme_reparticion = ?, conforme_legajo = ?,
      fallecimiento_fecha = ?, fallecimiento_hora = ?, fallecimiento_lugar = ?, fallecimiento_lugar_nro = ?,
      fallecimiento_localidad = ?, fallecimiento_provincia = ?,
      fallecimiento_sala = ?, fallecimiento_medico = ?,
      cementerio_nombre = ?, cementerio_fecha_hora_entierro = ?, cementerio_tipo_servicio = ?,
      cementerio_nro = ?, cementerio_folio = ?, cementerio_tomo = ?, cementerio_seccion = ?,
      cementerio_murete = ?, cementerio_sepultura = ?, cementerio_cuerpo = ?, cementerio_nicho = ?,
      empresa_carroza = ?, empresa_furgon = ?, empresa_remis_acompanamiento = ?, empresa_detalles_florales = ?
      WHERE id = ?`;

    const params = [
      datos.fecha_contratacion || null, datos.mutual || null,
      datos.fallecido_nombres || null, datos.fallecido_apellidos || null, datos.fallecido_dni_tipo || 'DNI', datos.fallecido_dni_numero || null,
      datos.fallecido_fecha_nacimiento || null, datos.fallecido_hora_nacimiento || null, edadCalculada || null, datos.fallecido_nacionalidad || null,
      datos.fallecido_estado_civil || null, datos.fallecido_genero || null,
      datos.fallecido_domicilio || null, datos.fallecido_domicilio_nro || null, datos.fallecido_localidad || null, datos.fallecido_provincia || null, datos.fallecido_ocupacion || null,
      datos.fallecido_padre_nombre || null, datos.fallecido_madre_nombre || null,
      datos.fallecido_conyuge_nombre || null, datos.fallecido_conyuge_dni_tipo || 'DNI', datos.fallecido_conyuge_dni_numero || null,
      datos.conforme_nombres || null, datos.conforme_apellidos || null, datos.conforme_dni_tipo || 'DNI', datos.conforme_dni_numero || null,
      datos.conforme_parentesco || null, datos.conforme_domicilio || null, datos.conforme_domicilio_nro || null, datos.conforme_localidad || null, datos.conforme_telefono_1 || null,
      datos.conforme_telefono_2 || null, datos.conforme_email || null, datos.conforme_ocupacion || null,
      datos.conforme_reparticion || null, datos.conforme_legajo || null,
      datos.fallecimiento_fecha || null, datos.fallecimiento_hora || null, datos.fallecimiento_lugar || null, datos.fallecimiento_lugar_nro || null,
      datos.fallecimiento_localidad || null, datos.fallecimiento_provincia || null,
      datos.fallecimiento_sala || null, datos.fallecimiento_medico || null,
      datos.cementerio_nombre || null, datos.cementerio_fecha_hora_entierro || null, datos.cementerio_tipo_servicio || null,
      datos.cementerio_nro || null, datos.cementerio_folio || null, datos.cementerio_tomo || null, datos.cementerio_seccion || null,
      datos.cementerio_murete || null, datos.cementerio_sepultura || null, datos.cementerio_cuerpo || null, datos.cementerio_nicho || null,
      datos.empresa_carroza || null, datos.empresa_furgon || null, datos.empresa_remis_acompanamiento || null, datos.empresa_detalles_florales || null,
      id
    ];

    console.log("SQL UPDATE:", sql);
    console.log("PARAMS COUNT:", params.length);

    db.run(sql, params, function(err) {
      if (err) {
        console.error("ERROR SQLITE AL ACTUALIZAR FICHA:", err.message);
        return res.status(500).json({ error: "Error al actualizar los datos", details: err.message });
      }
      res.json({ message: "Ficha actualizada correctamente", edad_calculada: edadCalculada });
    });
  } catch (error) {
    console.error("ERROR CRITICO EN actualizarFicha:", error.message);
    res.status(500).json({ error: "Error critico en el servidor", details: error.message });
  }
};
