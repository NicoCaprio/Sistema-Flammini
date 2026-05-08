import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ConsultaFichas = ({ onBack }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [resultados, setResultados] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Estados para Modales
  const [modalView, setModalView] = useState(false);
  const [modalEdit, setModalEdit] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [selectedFicha, setSelectedFicha] = useState(null);
  const [editFormData, setEditFormData] = useState({});

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchTerm.length >= 2) {
        buscar();
      } else {
        setResultados([]);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  const buscar = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`/api/fichas/buscar?query=${searchTerm}`);
      setResultados(response.data);
    } catch (error) {
      console.error("Error al buscar fichas:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEliminar = async (id, numeroFicha) => {
    if (window.confirm(`¿Estás seguro de que deseas eliminar permanentemente la ficha Nº ${numeroFicha}?`)) {
      try {
        await axios.delete(`/api/fichas/${id}`);
        setResultados(prev => prev.filter(f => f.id !== id));
      } catch (error) {
        alert("Error al eliminar la ficha");
      }
    }
  };

  const openViewModal = (ficha) => {
    setSelectedFicha(ficha);
    setModalView(true);
  };

  const openEditModal = (ficha) => {
    setSelectedFicha(ficha);
    setEditFormData({ ...ficha });
    setModalEdit(true);
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.put(`/api/fichas/${selectedFicha.id}`, editFormData);
      setModalEdit(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
      buscar(); // Refrescar lista
    } catch (error) {
      console.error("Error completo:", error);
      const msg = error.response?.data?.details || error.message;
      alert("Error al actualizar la ficha: " + msg);
    }
  };

  // Componente para renderizar una sección de datos en el modal de vista
  const ViewSection = ({ title, data }) => (
    <div className="view-section">
      <h4>{title}</h4>
      <div className="view-grid">
        {Object.entries(data).map(([label, value]) => (
          <div key={label} className="view-item">
            <span className="view-label">{label}:</span>
            <span className="view-value">{value || '-'}</span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="consulta-container">
      <button className="back-button" onClick={onBack}>← Volver al Inicio</button>
      <h2>Consulta por Ficha</h2>
      
      <div className="search-box">
        <input
          type="text"
          placeholder="Buscar por nombre, apellido, DNI o Nº de ficha..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          autoFocus
          autoComplete="off"
        />
        {loading && <span className="loader-mini">Cargando...</span>}
      </div>

      <div className="results-container">
        {resultados.length > 0 ? (
          <table className="results-table">
            <thead>
              <tr>
                <th>Ficha Nº</th>
                <th>Fecha</th>
                <th>Fallecido</th>
                <th>DNI</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {resultados.map(ficha => (
                <tr key={ficha.id}>
                  <td><strong>{ficha.numero_ficha}</strong></td>
                  <td>{ficha.fecha_contratacion}</td>
                  <td>{ficha.fallecido_apellidos}, {ficha.fallecido_nombres}</td>
                  <td>{ficha.fallecido_dni_numero}</td>
                  <td className="actions-cell">
                    <button className="btn-action view" title="Ver detalle" onClick={() => openViewModal(ficha)}>👁️</button>
                    <button className="btn-action edit" title="Editar" onClick={() => openEditModal(ficha)}>✏️</button>
                    <button 
                      className="btn-action delete" 
                      title="Eliminar"
                      onClick={() => handleEliminar(ficha.id, ficha.numero_ficha)}
                    >
                      🗑️
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          searchTerm.length >= 2 && !loading && (
            <div className="no-results">
              No se encontraron fichas que coincidan con "{searchTerm}"
            </div>
          )
        )}
      </div>

      {/* ALERTA DE ÉXITO AMIGABLE */}
      {showSuccess && (
        <div className="toast-success">
          <span className="toast-icon">✅</span>
          <span className="toast-message">Ficha actualizada correctamente</span>
        </div>
      )}

      {/* MODAL DE VISTA PREVIA */}
      {modalView && selectedFicha && (
        <div className="modal-overlay">
          <div className="modal-content large">
            <div className="modal-header">
              <h3>Ficha Nº {selectedFicha.numero_ficha} - Detalles</h3>
              <button className="close-x" onClick={() => setModalView(false)}>&times;</button>
            </div>
            <div className="modal-body scrollable">
              <ViewSection title="Datos Generales" data={{
                "Fecha Contratación": selectedFicha.fecha_contratacion,
                "Nº Beneficio": selectedFicha.numero_beneficio,
                "Mutual": selectedFicha.mutual
              }} />
              <ViewSection title="Datos del Fallecido" data={{
                "Nombres": selectedFicha.fallecido_nombres,
                "Apellidos": selectedFicha.fallecido_apellidos,
                "DNI": `${selectedFicha.fallecido_dni_tipo} ${selectedFicha.fallecido_dni_numero}`,
                "Género": selectedFicha.fallecido_genero,
                "Edad": selectedFicha.fallecido_edad_calculada,
                "Nacionalidad": selectedFicha.fallecido_nacionalidad,
                "Estado Civil": selectedFicha.fallecido_estado_civil,
                "Domicilio": `${selectedFicha.fallecido_domicilio} ${selectedFicha.fallecido_domicilio_nro}`,
                "Localidad": selectedFicha.fallecido_localidad,
                "Provincia": selectedFicha.fallecido_provincia,
                "Ocupación": selectedFicha.fallecido_ocupacion
              }} />
              <ViewSection title="Datos del Conforme" data={{
                "Nombres": selectedFicha.conforme_nombres,
                "Apellidos": selectedFicha.conforme_apellidos,
                "DNI": `${selectedFicha.conforme_dni_tipo} ${selectedFicha.conforme_dni_numero}`,
                "Parentesco": selectedFicha.conforme_parentesco,
                "Teléfonos": `${selectedFicha.conforme_telefono_1} / ${selectedFicha.conforme_telefono_2}`,
                "Email": selectedFicha.conforme_email
              }} />
              <ViewSection title="Datos Fallecimiento" data={{
                "Fecha/Hora": `${selectedFicha.fallecimiento_fecha} ${selectedFicha.fallecimiento_hora}`,
                "Lugar": `${selectedFicha.fallecimiento_lugar} ${selectedFicha.fallecimiento_lugar_nro}`,
                "Localidad/Provincia": `${selectedFicha.fallecimiento_localidad}, ${selectedFicha.fallecimiento_provincia}`,
                "Sala": selectedFicha.fallecimiento_sala,
                "Médico": selectedFicha.fallecimiento_medico
              }} />
            </div>
            <div className="modal-footer">
              <button className="btn-close-modal" onClick={() => setModalView(false)}>Cerrar</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE EDICIÓN */}
      {modalEdit && selectedFicha && (
        <div className="modal-overlay">
          <div className="modal-content large">
            <div className="modal-header">
              <h3>Editar Ficha Nº {selectedFicha.numero_ficha}</h3>
              <button className="close-x" onClick={() => setModalEdit(false)}>&times;</button>
            </div>
            <form onSubmit={handleSaveEdit} className="edit-form-modal">
              <div className="modal-body scrollable">
                <div className="form-grid">
                  <div className="form-group">
                    <label>Fecha Contratación</label>
                    <input type="date" name="fecha_contratacion" value={editFormData.fecha_contratacion || ''} onChange={handleEditChange} />
                  </div>
                  <div className="form-group">
                    <label>Nombres Fallecido</label>
                    <input type="text" name="fallecido_nombres" value={editFormData.fallecido_nombres || ''} onChange={handleEditChange} />
                  </div>
                  <div className="form-group">
                    <label>Apellidos Fallecido</label>
                    <input type="text" name="fallecido_apellidos" value={editFormData.fallecido_apellidos || ''} onChange={handleEditChange} />
                  </div>
                  <div className="form-group">
                    <label>Género</label>
                    <select name="fallecido_genero" value={editFormData.fallecido_genero || ''} onChange={handleEditChange}>
                      <option value="Masculino">Masculino</option>
                      <option value="Femenino">Femenino</option>
                      <option value="Otro">Otro</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>DNI Número</label>
                    <input type="text" name="fallecido_dni_numero" value={editFormData.fallecido_dni_numero || ''} onChange={handleEditChange} />
                  </div>
                  <div className="form-group">
                    <label>Domicilio</label>
                    <input type="text" name="fallecido_domicilio" value={editFormData.fallecido_domicilio || ''} onChange={handleEditChange} />
                  </div>
                  <div className="form-group">
                    <label>Localidad</label>
                    <input type="text" name="fallecido_localidad" value={editFormData.fallecido_localidad || ''} onChange={handleEditChange} />
                  </div>
                  <div className="form-group">
                    <label>Sala</label>
                    <input type="text" name="fallecimiento_sala" value={editFormData.fallecimiento_sala || ''} onChange={handleEditChange} />
                  </div>
                  {/* Agregamos más campos según sea necesario... */}
                </div>
                <p className="edit-note">* Solo se muestran los campos principales para edición rápida en este ejemplo.</p>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-cancel" onClick={() => setModalEdit(false)}>Cancelar</button>
                <button type="submit" className="btn-save">Guardar Cambios</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConsultaFichas;
