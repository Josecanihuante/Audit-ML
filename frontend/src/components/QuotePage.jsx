import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { toast } from 'sonner';
import { Loader2, CheckCircle } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const QuotePage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    sector: '',
    service_type: '',
    description: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post(`${API}/quotes`, formData);
      setSubmitted(true);
      toast.success('¡Cotización enviada exitosamente!');
      setTimeout(() => {
        navigate('/');
      }, 3000);
    } catch (error) {
      toast.error('Error al enviar cotización');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-20 bg-gradient-to-br from-blue-50 via-white to-cyan-50">
        <Card className="w-full max-w-md glass-card border-0 shadow-xl text-center" data-testid="quote-success-card">
          <CardContent className="pt-12 pb-8">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="h-12 w-12 text-green-600" />
            </div>
            <h2 className="heading text-2xl font-bold text-slate-800 mb-3">
              ¡Solicitud Enviada!
            </h2>
            <p className="text-slate-600 mb-6">
              Nos pondremos en contacto contigo pronto para discutir la auditoría de tus procesos.
            </p>
            <Button onClick={() => navigate('/')} className="btn-primary">
              Volver al Inicio
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-20 bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="heading text-4xl sm:text-5xl font-bold text-slate-800 mb-4">
            Solicitar Cotización
          </h1>
          <p className="text-lg text-slate-600">
            Cuéntanos sobre los procesos empresariales que necesitas auditar y te contactaremos con una propuesta personalizada
          </p>
        </div>

        <Card className="glass-card border-0 shadow-xl" data-testid="quote-form-card">
          <CardHeader>
            <CardTitle className="heading text-2xl">Información del Proyecto</CardTitle>
            <CardDescription>
              Completa el formulario con los detalles de los procesos que deseas auditar
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Nombre Completo *</Label>
                  <Input
                    id="name"
                    data-testid="quote-name-input"
                    type="text"
                    placeholder="Juan Pérez"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    data-testid="quote-email-input"
                    type="email"
                    placeholder="tu@email.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                    className="h-11"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="company">Empresa *</Label>
                <Input
                  id="company"
                  data-testid="quote-company-input"
                  type="text"
                  placeholder="Mi Empresa S.A."
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  required
                  className="h-11"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="sector">Sector *</Label>
                  <Select 
                    value={formData.sector} 
                    onValueChange={(value) => setFormData({ ...formData, sector: value })}
                    required
                  >
                    <SelectTrigger className="h-11" data-testid="quote-sector-select">
                      <SelectValue placeholder="Selecciona un sector" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Finanzas">Finanzas y Contabilidad</SelectItem>
                      <SelectItem value="Operaciones">Procesos Operativos</SelectItem>
                      <SelectItem value="Tecnología">Tecnología e IT</SelectItem>
                      <SelectItem value="Cumplimiento">Cumplimiento Normativo</SelectItem>
                      <SelectItem value="Otro">Otro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="service_type">Tipo de Servicio *</Label>
                  <Select 
                    value={formData.service_type} 
                    onValueChange={(value) => setFormData({ ...formData, service_type: value })}
                    required
                  >
                    <SelectTrigger className="h-11" data-testid="quote-service-select">
                      <SelectValue placeholder="Selecciona un servicio" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Auditoría con ML">Auditoría con ML</SelectItem>
                      <SelectItem value="Desarrollo de Software">Desarrollo de Software</SelectItem>
                      <SelectItem value="Ambos">Auditoría + Automatización</SelectItem>
                      <SelectItem value="Consultoría">Consultoría</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Descripción del Proyecto *</Label>
                <Textarea
                  id="description"
                  data-testid="quote-description-input"
                  placeholder="Describe los procesos que necesitas auditar o automatizar, objetivos, plazos, etc."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                  rows={5}
                  className="resize-none"
                />
              </div>

              <Button 
                type="submit" 
                className="w-full btn-primary h-12 text-lg font-semibold" 
                disabled={loading}
                data-testid="quote-submit-button"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Enviando...
                  </>
                ) : (
                  'Enviar Solicitud'
                )}
              </Button>

              <p className="text-sm text-slate-500 text-center">
                * Campos obligatorios. Nos contactaremos contigo en un plazo de 24-48 horas.
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
