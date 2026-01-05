import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { toast } from 'sonner';
import { FileText, TrendingUp, AlertCircle, CheckCircle, Loader2, Plus, BarChart3 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const DashboardPage = ({ user }) => {
  const [stats, setStats] = useState(null);
  const [audits, setAudits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [analyzing, setAnalyzing] = useState(null);
  const [selectedAudit, setSelectedAudit] = useState(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    sector: '',
    file_name: ''
  });

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  const fetchData = async () => {
    try {
      const [statsRes, auditsRes] = await Promise.all([
        axios.get(`${API}/stats`, config),
        axios.get(`${API}/audits`, config)
      ]);
      setStats(statsRes.data);
      setAudits(auditsRes.data);
    } catch (error) {
      toast.error('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateAudit = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await axios.post(`${API}/audits`, formData, config);
      toast.success('Auditoría creada exitosamente');
      setShowCreateDialog(false);
      setFormData({ title: '', sector: '', file_name: '' });
      fetchData();
    } catch (error) {
      toast.error('Error al crear auditoría');
    } finally {
      setCreating(false);
    }
  };

  const handleAnalyze = async (auditId) => {
    setAnalyzing(auditId);
    try {
      await axios.post(`${API}/audits/${auditId}/analyze`, {}, config);
      toast.success('¡Análisis completado!');
      fetchData();
    } catch (error) {
      toast.error('Error al analizar auditoría');
    } finally {
      setAnalyzing(null);
    }
  };

  const viewDetails = async (auditId) => {
    try {
      const response = await axios.get(`${API}/audits/${auditId}`, config);
      setSelectedAudit(response.data);
    } catch (error) {
      toast.error('Error al cargar detalles');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" data-testid="dashboard-loading">
        <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 pt-24 pb-12 px-4" data-testid="dashboard-page">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="heading text-4xl font-bold text-slate-800 mb-2">
            Bienvenido, {user.name}
          </h1>
          <p className="text-slate-600">Gestiona las auditorías de tus procesos empresariales y análisis predictivos</p>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="glass-card stat-card border-0 shadow-lg" data-testid="stat-total-audits">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600 mb-1">Total Auditorías</p>
                  <p className="text-3xl font-bold text-slate-800">{stats?.total_audits || 0}</p>
                </div>
                <FileText className="h-12 w-12 text-blue-600 opacity-80" />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card stat-card border-0 shadow-lg" data-testid="stat-completed-audits">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600 mb-1">Completadas</p>
                  <p className="text-3xl font-bold text-green-600">{stats?.completed_audits || 0}</p>
                </div>
                <CheckCircle className="h-12 w-12 text-green-600 opacity-80" />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card stat-card border-0 shadow-lg" data-testid="stat-pending-audits">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600 mb-1">Pendientes</p>
                  <p className="text-3xl font-bold text-orange-600">{stats?.pending_audits || 0}</p>
                </div>
                <AlertCircle className="h-12 w-12 text-orange-600 opacity-80" />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card stat-card border-0 shadow-lg" data-testid="stat-avg-risk">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600 mb-1">Riesgo Promedio</p>
                  <p className="text-3xl font-bold text-purple-600">
                    {stats?.avg_risk_score ? stats.avg_risk_score.toFixed(1) : '0'}%
                  </p>
                </div>
                <TrendingUp className="h-12 w-12 text-purple-600 opacity-80" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Actions */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="heading text-2xl font-bold text-slate-800">Mis Auditorías</h2>
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button className="btn-primary" data-testid="create-audit-button">
                <Plus className="h-4 w-4 mr-2" />
                Nueva Auditoría
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md" data-testid="create-audit-dialog">
              <DialogHeader>
                <DialogTitle className="heading text-2xl">Crear Nueva Auditoría</DialogTitle>
                <DialogDescription>
                  Ingresa los detalles de la auditoría a realizar
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateAudit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Título</Label>
                  <Input
                    id="title"
                    data-testid="audit-title-input"
                    placeholder="Ej: Auditoría Q1 2025"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sector">Sector</Label>
                  <Select 
                    value={formData.sector} 
                    onValueChange={(value) => setFormData({ ...formData, sector: value })}
                    required
                  >
                    <SelectTrigger data-testid="audit-sector-select">
                      <SelectValue placeholder="Selecciona un sector" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Finanzas">Finanzas</SelectItem>
                      <SelectItem value="Operaciones">Operaciones</SelectItem>
                      <SelectItem value="Tecnología">Tecnología</SelectItem>
                      <SelectItem value="Cumplimiento">Cumplimiento</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="file_name">Archivo (Opcional)</Label>
                  <Input
                    id="file_name"
                    data-testid="audit-file-input"
                    placeholder="documento.pdf"
                    value={formData.file_name}
                    onChange={(e) => setFormData({ ...formData, file_name: e.target.value })}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={creating} data-testid="submit-audit-button">
                  {creating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creando...
                    </>
                  ) : (
                    'Crear Auditoría'
                  )}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Audits List */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="audits-list">
          {audits.map((audit) => (
            <Card key={audit.id} className="glass-card border-0 shadow-lg hover:shadow-xl transition-shadow" data-testid={`audit-card-${audit.id}`}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="text-lg">{audit.title}</CardTitle>
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                    audit.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                  }`} data-testid={`audit-status-${audit.id}`}>
                    {audit.status === 'completed' ? 'Completada' : 'Pendiente'}
                  </span>
                </div>
                <CardDescription className="flex items-center gap-2">
                  <span className="font-medium text-blue-600">{audit.sector}</span>
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {audit.status === 'completed' && audit.risk_score !== null && (
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-slate-600">Nivel de Riesgo:</span>
                      <span className={`font-bold ${
                        audit.risk_level === 'Bajo' ? 'text-green-600' :
                        audit.risk_level === 'Medio' ? 'text-orange-600' : 'text-red-600'
                      }`} data-testid={`audit-risk-level-${audit.id}`}>
                        {audit.risk_level}
                      </span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          audit.risk_level === 'Bajo' ? 'bg-green-600' :
                          audit.risk_level === 'Medio' ? 'bg-orange-600' : 'bg-red-600'
                        }`}
                        style={{ width: `${audit.risk_score}%` }}
                        data-testid={`audit-risk-bar-${audit.id}`}
                      />
                    </div>
                    <p className="text-sm text-slate-600">{audit.risk_score.toFixed(1)}% Puntaje de Riesgo</p>
                  </div>
                )}
                <div className="flex gap-2">
                  {audit.status === 'pending' ? (
                    <Button 
                      onClick={() => handleAnalyze(audit.id)}
                      disabled={analyzing === audit.id}
                      className="flex-1"
                      data-testid={`analyze-button-${audit.id}`}
                    >
                      {analyzing === audit.id ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Analizando...
                        </>
                      ) : (
                        <>
                          <BarChart3 className="mr-2 h-4 w-4" />
                          Analizar
                        </>
                      )}
                    </Button>
                  ) : (
                    <Button 
                      onClick={() => viewDetails(audit.id)}
                      variant="outline"
                      className="flex-1"
                      data-testid={`view-details-button-${audit.id}`}
                    >
                      Ver Detalles
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {audits.length === 0 && (
          <div className="text-center py-12" data-testid="no-audits-message">
            <FileText className="h-16 w-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-600 mb-2">No hay auditorías</h3>
            <p className="text-slate-500">Crea tu primera auditoría para comenzar</p>
          </div>
        )}
      </div>

      {/* Audit Details Dialog */}
      <Dialog open={!!selectedAudit} onOpenChange={() => setSelectedAudit(null)}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="audit-details-dialog">
          {selectedAudit && (
            <>
              <DialogHeader>
                <DialogTitle className="heading text-2xl">{selectedAudit.title}</DialogTitle>
                <DialogDescription>Resultados del análisis predictivo</DialogDescription>
              </DialogHeader>
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold text-lg mb-3">Análisis de Riesgo</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-slate-50 rounded-lg">
                      <p className="text-sm text-slate-600 mb-1">Nivel de Riesgo</p>
                      <p className={`text-2xl font-bold ${
                        selectedAudit.risk_level === 'Bajo' ? 'text-green-600' :
                        selectedAudit.risk_level === 'Medio' ? 'text-orange-600' : 'text-red-600'
                      }`}>
                        {selectedAudit.risk_level}
                      </p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-lg">
                      <p className="text-sm text-slate-600 mb-1">Puntaje</p>
                      <p className="text-2xl font-bold text-slate-800">
                        {selectedAudit.risk_score?.toFixed(1)}%
                      </p>
                    </div>
                  </div>
                </div>

                {selectedAudit.trends && (
                  <div>
                    <h3 className="font-semibold text-lg mb-3">Tendencias</h3>
                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={selectedAudit.trends}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip />
                          <Line type="monotone" dataKey="value" stroke="#2563eb" strokeWidth={2} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}

                {selectedAudit.recommendations && (
                  <div>
                    <h3 className="font-semibold text-lg mb-3">Recomendaciones</h3>
                    <ul className="space-y-2">
                      {selectedAudit.recommendations.map((rec, idx) => (
                        <li key={idx} className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg">
                          <CheckCircle className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                          <span className="text-sm text-slate-700">{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
