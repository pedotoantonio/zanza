'use client';

import { Settings, Bell, Shield, Database, Globe } from 'lucide-react';

const settingsSections = [
  {
    title: 'Notifiche',
    description: 'Configura le notifiche email e push',
    icon: Bell,
    items: ['Email nuovi utenti', 'Alert dispute', 'Report giornaliero'],
  },
  {
    title: 'Sicurezza',
    description: 'Impostazioni di sicurezza della piattaforma',
    icon: Shield,
    items: ['Requisiti KYC', 'Rate limiting', 'Blocco IP'],
  },
  {
    title: 'Database',
    description: 'Backup e manutenzione',
    icon: Database,
    items: ['Backup automatico', 'Pulizia dati', 'Esportazione'],
  },
  {
    title: 'Generali',
    description: 'Impostazioni generali della piattaforma',
    icon: Globe,
    items: ['Commissioni', 'Termini di servizio', 'Manutenzione'],
  },
];

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Impostazioni</h2>
        <p className="text-gray-600">Configurazione della piattaforma</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {settingsSections.map((section) => (
          <div
            key={section.title}
            className="bg-white rounded-xl shadow-sm border border-gray-100 p-6"
          >
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                <section.icon className="w-6 h-6 text-gray-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">{section.title}</h3>
                <p className="text-sm text-gray-600 mt-1">{section.description}</p>
                <ul className="mt-4 space-y-2">
                  {section.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
                    >
                      <span className="text-sm text-gray-700">{item}</span>
                      <button className="text-primary text-sm font-medium hover:text-primary/80">
                        Configura
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Platform Info */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center space-x-3 mb-4">
          <Settings className="w-5 h-5 text-gray-600" />
          <h3 className="font-semibold text-gray-900">Informazioni piattaforma</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-sm text-gray-500">Versione</p>
            <p className="font-medium text-gray-900">1.0.0</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Ambiente</p>
            <p className="font-medium text-gray-900">Production</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">API</p>
            <p className="font-medium text-gray-900">v1</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Database</p>
            <p className="font-medium text-gray-900">PostgreSQL</p>
          </div>
        </div>
      </div>
    </div>
  );
}
