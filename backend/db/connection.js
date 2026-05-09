const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'flammini.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error al conectar con SQLite:', err.message);
  } else {
    console.log('Conectado a la base de datos SQLite.');
    initDb();
  }
});

function initDb() {
  db.serialize(() => {
    // Tabla de Fichas (Alta de Fallecido)
    db.run(`CREATE TABLE IF NOT EXISTS fichas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      numero_ficha INTEGER UNIQUE,
      fecha_contratacion TEXT,
      mutual TEXT,
      
      -- Datos del Fallecido
      fallecido_nombres TEXT,
      fallecido_apellidos TEXT,
      fallecido_dni_tipo TEXT,
      fallecido_dni_numero TEXT,
      fallecido_fecha_nacimiento TEXT,
      fallecido_hora_nacimiento TEXT,
      fallecido_edad_calculada TEXT,
      fallecido_nacionalidad TEXT,
      fallecido_estado_civil TEXT,
      fallecido_genero TEXT,
      fallecido_domicilio TEXT,
      fallecido_domicilio_nro TEXT,
      fallecido_localidad TEXT,
      fallecido_provincia TEXT,
      fallecido_ocupacion TEXT,
      
      -- Datos Menor < 14
      fallecido_padre_nombre TEXT,
      fallecido_madre_nombre TEXT,
      
      -- Cónyuge
      fallecido_conyuge_nombre TEXT,
      fallecido_conyuge_dni_tipo TEXT,
      fallecido_conyuge_dni_numero TEXT,
      
      -- Datos Conforme (Autorizante)
      conforme_nombres TEXT,
      conforme_apellidos TEXT,
      conforme_dni_tipo TEXT,
      conforme_dni_numero TEXT,
      conforme_parentesco TEXT,
      conforme_domicilio TEXT,
      conforme_domicilio_nro TEXT,
      conforme_localidad TEXT,
      conforme_telefono_1 TEXT,
      conforme_telefono_2 TEXT,
      conforme_email TEXT,
      conforme_ocupacion TEXT,
      conforme_reparticion TEXT,
      conforme_legajo TEXT,
      
      -- Datos Fallecimiento
      fallecimiento_fecha TEXT,
      fallecimiento_hora TEXT,
      fallecimiento_lugar TEXT,
      fallecimiento_lugar_nro TEXT,
      fallecimiento_localidad TEXT,
      fallecimiento_provincia TEXT,
      fallecimiento_sala TEXT,
      fallecimiento_medico TEXT,
      
      -- Cementerio y Logística
      cementerio_nombre TEXT,
      cementerio_fecha_hora_entierro TEXT,
      cementerio_tipo_servicio TEXT,
      cementerio_nro TEXT,
      cementerio_folio TEXT,
      cementerio_tomo TEXT,
      cementerio_seccion TEXT,
      cementerio_murete TEXT,
      cementerio_sepultura TEXT,
      cementerio_cuerpo TEXT,
      cementerio_nicho TEXT,
      
      -- Empresa
      empresa_carroza TEXT,
      empresa_furgon TEXT,
      empresa_remis_acompanamiento TEXT,
      empresa_detalles_florales TEXT,
      
      -- Metadatos
      creado_el DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Tabla de configuración para el número de ficha inicial
    db.run(`CREATE TABLE IF NOT EXISTS config (
      key TEXT PRIMARY KEY,
      value TEXT
    )`);

    // Inicializar número de ficha si no existe (empezando en 14900 como hablamos)
    db.get("SELECT value FROM config WHERE key = 'last_ficha_number'", (err, row) => {
      if (!row) {
        db.run("INSERT INTO config (key, value) VALUES ('last_ficha_number', '14899')");
      }
    });

    // MIGRACIÓN PROACTIVA: Verificar si existe la columna fallecido_genero
    db.all("PRAGMA table_info(fichas)", (err, columns) => {
      if (err) return;
      const tieneGenero = columns.some(c => c.name === 'fallecido_genero');
      if (!tieneGenero) {
        console.log("Migración: Agregando columna fallecido_genero...");
        db.run("ALTER TABLE fichas ADD COLUMN fallecido_genero TEXT", (err) => {
          if (err) console.error("Error al agregar fallecido_genero:", err.message);
        });
      }

      const tieneHoraNac = columns.some(c => c.name === 'fallecido_hora_nacimiento');
      if (!tieneHoraNac) {
        console.log("Migración: Agregando columna fallecido_hora_nacimiento...");
        db.run("ALTER TABLE fichas ADD COLUMN fallecido_hora_nacimiento TEXT", (err) => {
          if (err) console.error("Error al agregar fallecido_hora_nacimiento:", err.message);
        });
      }

      // Eliminar fallecido_lugar_nacimiento si existe (SQLite no permite DROP COLUMN fácilmente en versiones viejas, 
      // pero al menos no fallará si intentamos insertar y no está)
    });
  });
}

module.exports = db;
