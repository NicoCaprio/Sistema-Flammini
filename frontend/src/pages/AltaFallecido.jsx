import React, { useState, useEffect } from 'react';
import axios from 'axios';

const AltaFallecido = ({ onBack }) => {
  const [formData, setFormData] = useState({
    fecha_contratacion: new Date().toISOString().split('T')[0],
    mutual: '',
    fallecido_nombres: '',
    fallecido_apellidos: '',
    fallecido_dni_tipo: 'DNI',
    fallecido_dni_numero: '',
    fallecido_fecha_nacimiento: '',
    fallecido_hora_nacimiento: '',
    fallecido_nacionalidad: '',
    fallecido_estado_civil: '',
    fallecido_genero: '',
    fallecido_domicilio: '',
    fallecido_domicilio_nro: '',
    fallecido_localidad: '',
    fallecido_provincia: '',
    fallecido_ocupacion: '',
    fallecido_padre_nombre: '',
    fallecido_madre_nombre: '',
    fallecido_conyuge_nombre: '',
    fallecido_conyuge_dni_tipo: 'DNI',
    fallecido_conyuge_dni_numero: '',
    conforme_nombres: '',
    conforme_apellidos: '',
    conforme_dni_tipo: 'DNI',
    conforme_dni_numero: '',
    conforme_parentesco: '',
    conforme_domicilio: '',
    conforme_domicilio_nro: '',
    conforme_localidad: '',
    conforme_telefono_1: '',
    conforme_telefono_2: '',
    conforme_email: '',
    conforme_ocupacion: '',
    conforme_reparticion: '',
    conforme_legajo: '',
    fallecimiento_fecha: '',
    fallecimiento_hora: '',
    fallecimiento_lugar: '',
    fallecimiento_lugar_nro: '',
    fallecimiento_localidad: '',
    fallecimiento_provincia: '',
    fallecimiento_sala: '',
    fallecimiento_medico: '',
    cementerio_nombre: '',
    cementerio_fecha_hora_entierro: '',
    cementerio_tipo_servicio: '',
    cementerio_nro: '',
    cementerio_folio: '',
    cementerio_tomo: '',
    cementerio_seccion: '',
    cementerio_murete: '',
    cementerio_sepultura: '',
    cementerio_cuerpo: '',
    cementerio_nicho: '',
    empresa_carroza: '',
    empresa_furgon: '',
    empresa_remis_acompanamiento: '',
    empresa_detalles_florales: ''
  });

  const [showAdvanced, setShowAdvanced] = useState({
    laboral_fallecido: false,
    laboral_conforme: false,
    cementerio: false,
    empresa: false
  });

  const [esMenor, setEsMenor] = useState(false);
  const [esBebe, setEsBebe] = useState(false); // < 1 día
  const [edadVisible, setEdadVisible] = useState("");
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [resultadoFicha, setResultadoFicha] = useState(null);

  // Lógica para detectar si es menor de 14 años y calcular edad visible compleja
  useEffect(() => {
    if (formData.fallecido_fecha_nacimiento && formData.fallecimiento_fecha) {
      const nac = new Date(`${formData.fallecido_fecha_nacimiento}T${formData.fallecido_hora_nacimiento || '00:00'}`);
      const fall = new Date(`${formData.fallecimiento_fecha}T${formData.fallecimiento_hora || '00:00'}`);
      
      if (!isNaN(nac.getTime()) && !isNaN(fall.getTime())) {
        const diffMs = fall - nac;
        const diffHrs = diffMs / (1000 * 60 * 60);
        const diffDays = diffMs / (1000 * 60 * 60 * 24);

        // Determinamos si mostramos el campo de Hora de Nacimiento (esBebe)
        // Lo mostramos si la diferencia es menor a 48 horas para cubrir el caso de "1 día" 
        // y permitir al usuario refinar con la hora exacta si en realidad fueron menos de 24hs.
        const mostrarHoraNac = diffHrs < 48;
        setEsBebe(mostrarHoraNac);

        if (diffMs < 0) {
          setEdadVisible("0 horas");
          setEsMenor(true);
          return;
        }

        // 1. Menos de 24 horas REALES (con horas incluidas)
        if (diffHrs < 24) {
          const horas = Math.floor(diffHrs);
          setEdadVisible(`${horas} ${horas === 1 ? 'hora' : 'horas'}`);
          setEsMenor(true);
          return;
        }

        // 2. Menos de 1 mes (30 días)
        if (diffDays < 30) {
          const dias = Math.floor(diffDays);
          setEdadVisible(`${dias} ${dias === 1 ? 'día' : 'días'}`);
          setEsMenor(true);
          return;
        }

        // 3. Cálculo de meses y años
        let years = fall.getFullYear() - nac.getFullYear();
        let months = fall.getMonth() - nac.getMonth();
        let days = fall.getDate() - nac.getDate();

        if (days < 0) {
          months--;
          const ultimoDiaMesAnterior = new Date(fall.getFullYear(), fall.getMonth(), 0).getDate();
          days += ultimoDiaMesAnterior;
        }

        if (months < 0) {
          years--;
          months += 12;
        }

        setEsMenor(years < 14);

        if (years < 1) {
          const totalMonths = (years * 12) + months;
          setEdadVisible(`${totalMonths} ${totalMonths === 1 ? 'mes' : 'meses'}`);
        } else {
          setEdadVisible(`${years} ${years === 1 ? 'año' : 'años'}`);
        }
      } else {
        setEdadVisible("");
        setEsBebe(false);
      }
    } else {
      setEdadVisible("");
      setEsBebe(false);
    }
  }, [formData.fallecido_fecha_nacimiento, formData.fallecido_hora_nacimiento, formData.fallecimiento_fecha, formData.fallecimiento_hora]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post('/api/fichas', formData);
      setResultadoFicha(response.data);
      setShowModal(true);
    } catch (error) {
      alert("Error al guardar la ficha: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleAdvanced = (section) => {
    setShowAdvanced(prev => ({ ...prev, [section]: !prev[section] }));
  };

  return (
    <div className="alta-container">
      <button className="back-button" onClick={onBack}>← Volver al Inicio</button>
      <h2>Alta de Fallecido</h2>

      <form onSubmit={handleSubmit} className="fune-form" autoComplete="off">
        {/* CABECERA */}
        <section className="form-section">
          <div className="form-row">
            <div className="form-group">
              <label>Fecha de Contratación</label>
              <input type="date" name="fecha_contratacion" value={formData.fecha_contratacion} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Fecha Fallecimiento</label>
              <input type="date" name="fallecimiento_fecha" value={formData.fallecimiento_fecha} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Hora Fallecimiento</label>
              <input type="time" name="fallecimiento_hora" value={formData.fallecimiento_hora} onChange={handleChange} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Mutual</label>
              <input type="text" name="mutual" value={formData.mutual} onChange={handleChange} placeholder="Nombre de la mutual" />
            </div>
          </div>
        </section>

        {/* DATOS DEL FALLECIDO */}
        <section className="form-section">
          <h3>Datos del Fallecido</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Nombres</label>
              <input type="text" name="fallecido_nombres" value={formData.fallecido_nombres} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Apellidos</label>
              <input type="text" name="fallecido_apellidos" value={formData.fallecido_apellidos} onChange={handleChange} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Tipo Doc.</label>
              <select name="fallecido_dni_tipo" value={formData.fallecido_dni_tipo} onChange={handleChange}>
                <option value="DNI">DNI</option>
                <option value="LC">LC</option>
                <option value="LE">LE</option>
                <option value="PASAPORTE">Pasaporte</option>
                <option value="EXTRANJERO">Extranjero</option>
              </select>
            </div>
            <div className="form-group">
              <label>Número</label>
              <input type="text" name="fallecido_dni_numero" value={formData.fallecido_dni_numero} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Fecha Nacimiento</label>
              <input type="date" name="fallecido_fecha_nacimiento" value={formData.fallecido_fecha_nacimiento} onChange={handleChange} />
            </div>
            {esBebe && (
              <div className="form-group">
                <label>Hora Nacimiento</label>
                <input type="time" name="fallecido_hora_nacimiento" value={formData.fallecido_hora_nacimiento} onChange={handleChange} />
              </div>
            )}
            <div className="form-group">
              <label>Edad</label>
              <input type="text" value={edadVisible} readOnly className="readonly-input" placeholder="Se calcula solo..." />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group" style={{ flex: 3 }}>
              <label>Domicilio</label>
              <input type="text" name="fallecido_domicilio" value={formData.fallecido_domicilio} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>N°</label>
              <input type="text" name="fallecido_domicilio_nro" value={formData.fallecido_domicilio_nro} onChange={handleChange} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Localidad</label>
              <input type="text" name="fallecido_localidad" value={formData.fallecido_localidad} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Provincia</label>
              <input type="text" name="fallecido_provincia" value={formData.fallecido_provincia} onChange={handleChange} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Nacionalidad</label>
              <input type="text" name="fallecido_nacionalidad" value={formData.fallecido_nacionalidad} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Género</label>
              <select name="fallecido_genero" value={formData.fallecido_genero} onChange={handleChange}>
                <option value="">Seleccionar...</option>
                <option value="Masculino">Masculino</option>
                <option value="Femenino">Femenino</option>
                <option value="Otro">Otro</option>
                <option value="No especifica">No especifica</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Ocupación</label>
              <input type="text" name="fallecido_ocupacion" value={formData.fallecido_ocupacion} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Estado Civil</label>
              <input type="text" name="fallecido_estado_civil" value={formData.fallecido_estado_civil} onChange={handleChange} />
            </div>
          </div>

          {esMenor && (
            <div className="form-row highlight">
              <div className="form-group">
                <label>Nombre del Padre</label>
                <input type="text" name="fallecido_padre_nombre" value={formData.fallecido_padre_nombre} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Nombre de la Madre</label>
                <input type="text" name="fallecido_madre_nombre" value={formData.fallecido_madre_nombre} onChange={handleChange} />
              </div>
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <button type="button" className="btn-advanced" onClick={() => toggleAdvanced('laboral_fallecido')}>
                {showAdvanced.laboral_fallecido ? '- Menos datos' : '+ Datos Laborales/Cónyuge'}
              </button>
            </div>
          </div>

          {showAdvanced.laboral_fallecido && (
            <div className="advanced-box">
              <div className="form-row">
                <div className="form-group">
                  <label>Cónyuge (Nombre)</label>
                  <input type="text" name="fallecido_conyuge_nombre" value={formData.fallecido_conyuge_nombre} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>Cónyuge DNI</label>
                  <input type="text" name="fallecido_conyuge_dni_numero" value={formData.fallecido_conyuge_dni_numero} onChange={handleChange} />
                </div>
              </div>
            </div>
          )}
        </section>

        {/* DATOS FALLECIMIENTO */}
        <section className="form-section">
          <h3>Datos sobre el Fallecimiento</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Fecha Fallecimiento (Cabecera)</label>
              <input type="date" value={formData.fallecimiento_fecha} readOnly className="readonly-input" />
            </div>
            <div className="form-group">
              <label>Hora Fallecimiento (Cabecera)</label>
              <input type="time" value={formData.fallecimiento_hora} readOnly className="readonly-input" />
            </div>
            <div className="form-group">
              <label>Sala</label>
              <input type="text" name="fallecimiento_sala" value={formData.fallecimiento_sala} onChange={handleChange} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group" style={{ flex: 3 }}>
              <label>Lugar de Fallecimiento (Dirección/Hospital)</label>
              <input type="text" name="fallecimiento_lugar" value={formData.fallecimiento_lugar} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>N°</label>
              <input type="text" name="fallecimiento_lugar_nro" value={formData.fallecimiento_lugar_nro} onChange={handleChange} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Localidad</label>
              <input type="text" name="fallecimiento_localidad" value={formData.fallecimiento_localidad} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Provincia</label>
              <input type="text" name="fallecimiento_provincia" value={formData.fallecimiento_provincia} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Nombre del Médico</label>
              <input type="text" name="fallecimiento_medico" value={formData.fallecimiento_medico} onChange={handleChange} />
            </div>
          </div>
        </section>

        {/* CONFORME / AUTORIZANTE */}
        <section className="form-section">
          <h3>Datos del Conforme (Autorizante)</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Nombres</label>
              <input type="text" name="conforme_nombres" value={formData.conforme_nombres} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Apellidos</label>
              <input type="text" name="conforme_apellidos" value={formData.conforme_apellidos} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Parentesco</label>
              <input type="text" name="conforme_parentesco" value={formData.conforme_parentesco} onChange={handleChange} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Tipo Doc.</label>
              <select name="conforme_dni_tipo" value={formData.conforme_dni_tipo} onChange={handleChange}>
                <option value="DNI">DNI</option>
                <option value="LC">LC</option>
                <option value="LE">LE</option>
                <option value="PASAPORTE">Pasaporte</option>
              </select>
            </div>
            <div className="form-group">
              <label>DNI Número</label>
              <input type="text" name="conforme_dni_numero" value={formData.conforme_dni_numero} onChange={handleChange} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group" style={{ flex: 3 }}>
              <label>Domicilio</label>
              <input type="text" name="conforme_domicilio" value={formData.conforme_domicilio} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>N°</label>
              <input type="text" name="conforme_domicilio_nro" value={formData.conforme_domicilio_nro} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Localidad</label>
              <input type="text" name="conforme_localidad" value={formData.conforme_localidad} onChange={handleChange} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Teléfono 1</label>
              <input type="text" name="conforme_telefono_1" value={formData.conforme_telefono_1} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Teléfono 2</label>
              <input type="text" name="conforme_telefono_2" value={formData.conforme_telefono_2} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" name="conforme_email" value={formData.conforme_email} onChange={handleChange} />
            </div>
          </div>
          <div className="form-group">
            <button type="button" className="btn-advanced" onClick={() => toggleAdvanced('laboral_conforme')}>
              {showAdvanced.laboral_conforme ? '- Menos datos' : '+ Datos Laborales Conforme'}
            </button>
          </div>
          {showAdvanced.laboral_conforme && (
            <div className="advanced-box">
              <div className="form-row">
                <div className="form-group">
                  <label>Ocupación</label>
                  <input type="text" name="conforme_ocupacion" value={formData.conforme_ocupacion} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>Legajo</label>
                  <input type="text" name="conforme_legajo" value={formData.conforme_legajo} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>Repartición</label>
                  <input type="text" name="conforme_reparticion" value={formData.conforme_reparticion} onChange={handleChange} />
                </div>
              </div>
            </div>
          )}
        </section>

        {/* BOTÓN GUARDAR */}
        <div className="form-actions">
          <button type="submit" className="btn-save" disabled={loading}>
            {loading ? 'Guardando...' : 'CONFIRMAR ALTA'}
          </button>
        </div>
      </form>

      {/* MODAL DE ÉXITO */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-icon">✅</div>
            <h2>¡Ficha Creada con Éxito!</h2>
            <p className="ficha-numero-label">Número de Ficha asignado:</p>
            <div className="ficha-numero-valor">{resultadoFicha?.numero_ficha}</div>
            <p>Fallecido: <strong>{formData.fallecido_apellidos}, {formData.fallecido_nombres}</strong></p>
            <p>Conforme: <strong>{formData.conforme_apellidos}, {formData.conforme_nombres}</strong></p>
            <button className="btn-close-modal" onClick={() => window.location.reload()}>Finalizar y Volver</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AltaFallecido;
