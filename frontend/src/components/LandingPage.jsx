import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { ShieldCheck, TrendingUp, Cog, CheckCircle, BarChart3, FileText } from 'lucide-react';

export const LandingPage = () => {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="hero-gradient pt-32 pb-24 px-4">
        <div className="max-w-6xl mx-auto text-center text-white">
          <div className="fade-in">
            <h1 className="heading text-5xl sm:text-6xl lg:text-7xl font-bold mb-6">
              Auditoría Empresarial
              <br />
              <span className="text-cyan-200">con Machine Learning</span>
            </h1>
            <p className="text-lg sm:text-xl text-blue-100 mb-8 max-w-3xl mx-auto">
              Auditamos tus procesos empresariales con análisis predictivo de riesgos 
              y detección de tendencias impulsado por IA. Luego desarrollamos software para automatizar esos procesos.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register" data-testid="hero-register-button">
                <Button size="lg" className="bg-white text-blue-700 hover:bg-blue-50 font-semibold px-8 py-6 text-lg">
                  Comenzar Gratis
                </Button>
              </Link>
              <Link to="#servicios" data-testid="hero-services-link">
                <Button size="lg" variant="outline" className="border-2 border-white text-white hover:bg-white/10 font-semibold px-8 py-6 text-lg">
                  Ver Servicios
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-gradient-to-b from-slate-50 to-white" id="servicios">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="heading text-4xl sm:text-5xl font-bold text-slate-800 mb-4">
              Servicios de Auditoría Inteligente
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Soluciones especializadas para diversos sectores de negocio
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="glass-card stat-card border-0 shadow-lg" data-testid="feature-risk-analysis">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <ShieldCheck className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="heading text-xl font-bold text-slate-800 mb-3">
                  Análisis Predictivo de Riesgos
                </h3>
                <p className="text-slate-600">
                  Identificamos riesgos potenciales en tus procesos empresariales antes de que se conviertan en problemas 
                  usando algoritmos avanzados de machine learning.
                </p>
              </CardContent>
            </Card>

            <Card className="glass-card stat-card border-0 shadow-lg" data-testid="feature-trend-analysis">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-cyan-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <TrendingUp className="h-8 w-8 text-cyan-600" />
                </div>
                <h3 className="heading text-xl font-bold text-slate-800 mb-3">
                  Análisis de Tendencias
                </h3>
                <p className="text-slate-600">
                  Detectamos patrones y tendencias en tus procesos operativos para 
                  que tomes decisiones informadas basadas en datos concretos.
                </p>
              </CardContent>
            </Card>

            <Card className="glass-card stat-card border-0 shadow-lg" data-testid="feature-automation">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <Cog className="h-8 w-8 text-purple-600" />
                </div>
                <h3 className="heading text-xl font-bold text-slate-800 mb-3">
                  Automatización de Procesos
                </h3>
                <p className="text-slate-600">
                  Desarrollamos software a medida para automatizar los procesos 
                  que auditamos en tu empresa y mejorar tu eficiencia operativa.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Sectors Section */}
      <section className="py-20 px-4 bg-slate-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="heading text-4xl sm:text-5xl font-bold text-slate-800 mb-4">
              Sectores que Atendemos
            </h2>
            <p className="text-lg text-slate-600">
              Auditoría especializada para múltiples industrias
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { name: 'Finanzas y Contabilidad', icon: BarChart3 },
              { name: 'Procesos Operativos', icon: Cog },
              { name: 'Tecnología e IT', icon: CheckCircle },
              { name: 'Cumplimiento Normativo', icon: FileText }
            ].map((sector, idx) => (
              <Card key={idx} className="glass-card hover:shadow-xl transition-shadow duration-300 border-0" data-testid={`sector-card-${idx}`}>
                <CardContent className="p-6 text-center">
                  <sector.icon className="h-12 w-12 text-blue-600 mx-auto mb-4" />
                  <h3 className="font-semibold text-slate-800">{sector.name}</h3>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600">
        <div className="max-w-4xl mx-auto text-center text-white">
          <h2 className="heading text-4xl sm:text-5xl font-bold mb-6">
            ¿Listo para Auditar tus Procesos?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Solicita una cotización personalizada y descubre cómo podemos auditar y automatizar tus procesos empresariales
          </p>
          <Link to="/quote" data-testid="cta-quote-button">
            <Button size="lg" className="bg-white text-blue-700 hover:bg-blue-50 font-semibold px-8 py-6 text-lg">
              Solicitar Cotización
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 py-12 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <ShieldCheck className="h-8 w-8 text-blue-400" />
            <span className="heading text-2xl font-bold text-white">AuditPro ML</span>
          </div>
          <p className="mb-4">
            Auditoría empresarial con machine learning y desarrollo de software para automatización de procesos
          </p>
          <p className="text-sm text-slate-400">
            © 2025 AuditPro ML. Todos los derechos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
};
