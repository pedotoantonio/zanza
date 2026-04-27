import { Link } from 'react-router-dom';
import { Search, Shield, Lock, Star, ArrowRight, Building, Car, Users, Gem, Briefcase } from 'lucide-react';

const verticals = [
  { code: 'REAL_ESTATE', name: 'Immobiliare', icon: Building, color: 'bg-blue-500' },
  { code: 'VEHICLES', name: 'Veicoli', icon: Car, color: 'bg-green-500' },
  { code: 'RECRUITING', name: 'Recruiting', icon: Users, color: 'bg-purple-500' },
  { code: 'CONTACTS', name: 'Contatti', icon: Briefcase, color: 'bg-orange-500' },
  { code: 'COLLECTIBLES', name: 'Collezionismo', icon: Gem, color: 'bg-pink-500' },
];

const features = [
  {
    icon: Lock,
    title: 'Informazioni protette',
    description: 'I dati sensibili sono crittografati e accessibili solo dopo il pagamento.',
  },
  {
    icon: Shield,
    title: 'Escrow sicuro',
    description: 'I pagamenti sono trattenuti in escrow fino alla conferma dell\'esito.',
  },
  {
    icon: Star,
    title: 'Reputazione verificata',
    description: 'Sistema di recensioni bilaterali per garantire affidabilità.',
  },
];

export default function HomePage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary to-blue-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Il marketplace dell'informazione di valore
            </h1>
            <p className="text-xl text-blue-100 mb-8">
              Connetti chi ha informazioni preziose con chi le cerca.
              Transazioni sicure, divulgazione progressiva, reputazione verificata.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/listings"
                className="inline-flex items-center justify-center bg-white text-primary px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
              >
                <Search className="w-5 h-5 mr-2" />
                Esplora i listing
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-500 transition-colors"
              >
                Inizia ora
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Verticals Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-10">
            Categorie
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {verticals.map((vertical) => (
              <Link
                key={vertical.code}
                to={`/listings?verticalCode=${vertical.code}`}
                className="flex flex-col items-center p-6 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors group"
              >
                <div className={`${vertical.color} w-14 h-14 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                  <vertical.icon className="w-7 h-7 text-white" />
                </div>
                <span className="text-gray-900 font-medium">{vertical.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-4">
            Come funziona
          </h2>
          <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
            Un processo semplice e sicuro per vendere e acquistare informazioni di valore
          </p>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Skilled (Seller) */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-primary mb-4">Per chi vende (Skilled)</h3>
              <ol className="space-y-4">
                <li className="flex items-start">
                  <span className="flex-shrink-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm font-medium mr-3">1</span>
                  <span className="text-gray-700">Crea un listing con metadati pubblici che descrivono l'informazione</span>
                </li>
                <li className="flex items-start">
                  <span className="flex-shrink-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm font-medium mr-3">2</span>
                  <span className="text-gray-700">Carica i dati sensibili nel vault crittografato</span>
                </li>
                <li className="flex items-start">
                  <span className="flex-shrink-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm font-medium mr-3">3</span>
                  <span className="text-gray-700">Pubblica e ricevi manifestazioni di interesse</span>
                </li>
                <li className="flex items-start">
                  <span className="flex-shrink-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm font-medium mr-3">4</span>
                  <span className="text-gray-700">Proponi i termini e ricevi il pagamento in escrow</span>
                </li>
              </ol>
            </div>

            {/* Scout (Buyer) */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-blue-600 mb-4">Per chi compra (Scout)</h3>
              <ol className="space-y-4">
                <li className="flex items-start">
                  <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium mr-3">1</span>
                  <span className="text-gray-700">Esplora i listing e trova informazioni di interesse</span>
                </li>
                <li className="flex items-start">
                  <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium mr-3">2</span>
                  <span className="text-gray-700">Manifesta interesse e ricevi una proposta</span>
                </li>
                <li className="flex items-start">
                  <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium mr-3">3</span>
                  <span className="text-gray-700">Accetta e paga - i fondi vanno in escrow</span>
                </li>
                <li className="flex items-start">
                  <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium mr-3">4</span>
                  <span className="text-gray-700">Accedi al vault, verifica e conferma l'esito</span>
                </li>
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-12">
            Perché scegliere Zanzà
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center">
                <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Pronto a iniziare?</h2>
          <p className="text-gray-400 mb-8 max-w-xl mx-auto">
            Registrati gratuitamente e inizia a vendere o acquistare informazioni di valore
          </p>
          <Link
            to="/register"
            className="inline-flex items-center bg-primary text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors"
          >
            Crea il tuo account
            <ArrowRight className="w-5 h-5 ml-2" />
          </Link>
        </div>
      </section>
    </div>
  );
}
