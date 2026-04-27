import { Link } from 'react-router-dom';
import { ReactNode } from 'react';
import { LucideIcon } from 'lucide-react';
import {
  BookOpen,
  UserPlus,
  Search,
  FileText,
  Handshake,
  Lock,
  Star,
  Shield,
  HelpCircle,
  ChevronRight,
  ArrowLeft,
  Mail,
  Key,
  Eye,
  CheckCircle,
  AlertTriangle,
  Euro,
  Clock,
} from 'lucide-react';

interface SectionProps {
  id: string;
  icon: LucideIcon;
  title: string;
  children: ReactNode;
}

function Section({ id, icon: Icon, title, children }: SectionProps) {
  return (
    <section id={id} className="mb-12 scroll-mt-24">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-primary/10 rounded-lg">
          <Icon className="w-6 h-6 text-primary" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
      </div>
      <div className="prose prose-gray max-w-none">
        {children}
      </div>
    </section>
  );
}

interface StepProps {
  number: number;
  title: string;
  children: ReactNode;
}

function Step({ number, title, children }: StepProps) {
  return (
    <div className="flex gap-4 mb-4">
      <div className="flex-shrink-0 w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center font-bold text-sm">
        {number}
      </div>
      <div>
        <h4 className="font-semibold text-gray-900 mb-1">{title}</h4>
        <p className="text-gray-600">{children}</p>
      </div>
    </div>
  );
}

interface TipProps {
  type?: 'info' | 'warning' | 'success';
  children: ReactNode;
}

function Tip({ type = 'info', children }: TipProps) {
  const styles: Record<string, string> = {
    info: 'bg-blue-50 border-blue-200 text-blue-800',
    warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
    success: 'bg-green-50 border-green-200 text-green-800',
  };
  const icons: Record<string, LucideIcon> = {
    info: HelpCircle,
    warning: AlertTriangle,
    success: CheckCircle,
  };
  const Icon = icons[type];

  return (
    <div className={`flex gap-3 p-4 rounded-lg border ${styles[type]} my-4`}>
      <Icon className="w-5 h-5 flex-shrink-0 mt-0.5" />
      <p className="text-sm">{children}</p>
    </div>
  );
}

export default function GuidaPage() {
  const sections = [
    { id: 'introduzione', title: 'Introduzione', icon: BookOpen },
    { id: 'registrazione', title: 'Registrazione e Accesso', icon: UserPlus },
    { id: 'ricerca', title: 'Cercare Informazioni', icon: Search },
    { id: 'listings', title: 'Creare un Listing', icon: FileText },
    { id: 'deals', title: 'Gestire i Deal', icon: Handshake },
    { id: 'vault', title: 'Il Vault Crittografato', icon: Lock },
    { id: 'reputazione', title: 'Sistema di Reputazione', icon: Star },
    { id: 'sicurezza', title: 'Sicurezza e Privacy', icon: Shield },
    { id: 'faq', title: 'Domande Frequenti', icon: HelpCircle },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Link to="/" className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Torna alla Home
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <BookOpen className="w-8 h-8 text-primary" />
            Guida Utente Zanza
          </h1>
          <p className="mt-2 text-gray-600">
            Tutto quello che devi sapere per utilizzare la piattaforma
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8">
          {/* Sidebar Navigation */}
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <nav className="sticky top-24 bg-white rounded-xl shadow-sm p-4">
              <h3 className="font-semibold text-gray-900 mb-3">Indice</h3>
              <ul className="space-y-1">
                {sections.map((section) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-primary rounded-lg transition-colors"
                    >
                      <section.icon className="w-4 h-4" />
                      {section.title}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          {/* Main Content */}
          <main className="flex-1 bg-white rounded-xl shadow-sm p-8">

            {/* Introduzione */}
            <Section id="introduzione" icon={BookOpen} title="Introduzione">
              <p className="text-lg text-gray-700 mb-4">
                Benvenuto su <strong>Zanza</strong>, il marketplace dell'informazione di valore.
                La nostra piattaforma permette a chi possiede informazioni preziose (Skilled) di
                monetizzarle vendendole a chi ne ha bisogno (Scout), attraverso un sistema sicuro
                di divulgazione progressiva, escrow e reputazione bilaterale.
              </p>

              <h3 className="text-xl font-semibold mt-6 mb-3">Come funziona?</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-semibold text-blue-900 mb-2">Sei uno Skilled?</h4>
                  <p className="text-blue-800 text-sm">
                    Hai informazioni di valore come contatti, lead qualificati, dati di mercato
                    o opportunita esclusive? Crea un listing, inserisci i dettagli nel vault
                    crittografato e inizia a guadagnare.
                  </p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg">
                  <h4 className="font-semibold text-green-900 mb-2">Sei uno Scout?</h4>
                  <p className="text-green-800 text-sm">
                    Cerchi informazioni specifiche per il tuo business? Esplora i listing,
                    valuta la reputazione del venditore e acquista in sicurezza con il
                    sistema di escrow.
                  </p>
                </div>
              </div>
            </Section>

            {/* Registrazione */}
            <Section id="registrazione" icon={UserPlus} title="Registrazione e Accesso">
              <h3 className="text-xl font-semibold mb-4">Creare un Account</h3>

              <Step number={1} title="Vai alla pagina di registrazione">
                Clicca su "Registrati" nella barra di navigazione o vai direttamente a /register
              </Step>

              <Step number={2} title="Inserisci i tuoi dati">
                Compila il form con la tua email e una password sicura. La password deve contenere
                almeno 8 caratteri, una lettera maiuscola, una minuscola, un numero e un carattere speciale.
              </Step>

              <Step number={3} title="Verifica la tua email">
                Riceverai un'email di verifica. Clicca sul link per attivare il tuo account.
              </Step>

              <Tip type="info">
                Puoi anche aggiungere il tuo numero di telefono per una maggiore sicurezza e
                per ricevere notifiche importanti.
              </Tip>

              <h3 className="text-xl font-semibold mt-8 mb-4">Requisiti Password</h3>
              <ul className="list-disc list-inside space-y-1 text-gray-700">
                <li>Minimo 8 caratteri</li>
                <li>Almeno una lettera maiuscola (A-Z)</li>
                <li>Almeno una lettera minuscola (a-z)</li>
                <li>Almeno un numero (0-9)</li>
                <li>Almeno un carattere speciale (!@#$%^&*...)</li>
              </ul>
            </Section>

            {/* Ricerca */}
            <Section id="ricerca" icon={Search} title="Cercare Informazioni">
              <p className="text-gray-700 mb-4">
                Usa la barra di ricerca per trovare listing che corrispondono alle tue esigenze.
              </p>

              <h3 className="text-xl font-semibold mb-4">Filtri Disponibili</h3>
              <div className="grid md:grid-cols-2 gap-4 mb-6">
                <div className="p-3 border rounded-lg">
                  <h4 className="font-medium">Categoria</h4>
                  <p className="text-sm text-gray-600">Immobiliare, Veicoli, Recruiting, Contatti, Collezionismo</p>
                </div>
                <div className="p-3 border rounded-lg">
                  <h4 className="font-medium">Prezzo</h4>
                  <p className="text-sm text-gray-600">Imposta un range di prezzo min-max</p>
                </div>
                <div className="p-3 border rounded-lg">
                  <h4 className="font-medium">Localita</h4>
                  <p className="text-sm text-gray-600">Cerca per zona geografica</p>
                </div>
                <div className="p-3 border rounded-lg">
                  <h4 className="font-medium">Reputazione</h4>
                  <p className="text-sm text-gray-600">Filtra per rating del venditore</p>
                </div>
              </div>

              <Tip type="success">
                I listing con il badge "Verificato" appartengono a Skilled con KYC completato,
                offrendo maggiori garanzie sulla qualita delle informazioni.
              </Tip>
            </Section>

            {/* Listings */}
            <Section id="listings" icon={FileText} title="Creare un Listing">
              <p className="text-gray-700 mb-4">
                Come Skilled, puoi creare listing per vendere le tue informazioni. Ogni listing
                ha due parti: i metadati pubblici (visibili a tutti) e il vault (crittografato,
                accessibile solo dopo il pagamento).
              </p>

              <h3 className="text-xl font-semibold mb-4">Passaggi per Creare un Listing</h3>

              <Step number={1} title="Scegli la categoria">
                Seleziona la categoria piu appropriata per la tua informazione (es. Immobiliare
                per lead di proprieta, Recruiting per contatti professionali).
              </Step>

              <Step number={2} title="Compila i metadati pubblici">
                Inserisci titolo, descrizione e tutti i dettagli che vuoi rendere visibili
                agli Scout per attirare interesse.
              </Step>

              <Step number={3} title="Imposta il prezzo">
                Scegli tra prezzo fisso, negoziabile o asta. Considera il valore reale
                dell'informazione e i prezzi di mercato.
              </Step>

              <Step number={4} title="Aggiungi il contenuto al Vault">
                Inserisci le informazioni sensibili nel vault crittografato. Queste saranno
                accessibili solo agli Scout che completano l'acquisto.
              </Step>

              <Step number={5} title="Pubblica">
                Rivedi tutti i dettagli e clicca "Pubblica" per rendere il listing visibile.
              </Step>

              <Tip type="warning">
                Non inserire mai informazioni sensibili nei metadati pubblici! Usa sempre il
                vault per i dati che vuoi proteggere.
              </Tip>
            </Section>

            {/* Deals */}
            <Section id="deals" icon={Handshake} title="Gestire i Deal">
              <p className="text-gray-700 mb-4">
                Un deal e il processo di transazione tra Scout e Skilled. Ecco come funziona:
              </p>

              <div className="space-y-4 mb-6">
                <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                  <div className="p-2 bg-blue-100 rounded-full">
                    <Eye className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold">1. Manifestazione di Interesse</h4>
                    <p className="text-sm text-gray-600">Lo Scout esprime interesse per un listing</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                  <div className="p-2 bg-purple-100 rounded-full">
                    <Euro className="w-4 h-4 text-purple-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold">2. Proposta Termini</h4>
                    <p className="text-sm text-gray-600">Lo Skilled propone il prezzo finale</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                  <div className="p-2 bg-green-100 rounded-full">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold">3. Accettazione e Pagamento</h4>
                    <p className="text-sm text-gray-600">Lo Scout accetta e paga in escrow</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                  <div className="p-2 bg-yellow-100 rounded-full">
                    <Lock className="w-4 h-4 text-yellow-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold">4. Accesso al Vault</h4>
                    <p className="text-sm text-gray-600">Lo Scout accede alle informazioni nel vault</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                  <div className="p-2 bg-indigo-100 rounded-full">
                    <Star className="w-4 h-4 text-indigo-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold">5. Conferma e Recensione</h4>
                    <p className="text-sm text-gray-600">Entrambe le parti confermano e lasciano una recensione</p>
                  </div>
                </div>
              </div>

              <Tip type="info">
                I fondi rimangono in escrow fino alla conferma di entrambe le parti. In caso di
                dispute, un moderatore interverra per risolvere la situazione.
              </Tip>
            </Section>

            {/* Vault */}
            <Section id="vault" icon={Lock} title="Il Vault Crittografato">
              <p className="text-gray-700 mb-4">
                Il Vault e il cuore della sicurezza di Zanza. Tutte le informazioni sensibili
                sono crittografate con AES-256-GCM, lo standard di sicurezza utilizzato anche
                dalle banche.
              </p>

              <h3 className="text-xl font-semibold mb-4">Come Funziona</h3>
              <ul className="space-y-2 text-gray-700">
                <li className="flex items-start gap-2">
                  <Key className="w-5 h-5 text-primary mt-0.5" />
                  <span>Ogni vault ha una chiave unica generata automaticamente</span>
                </li>
                <li className="flex items-start gap-2">
                  <Shield className="w-5 h-5 text-primary mt-0.5" />
                  <span>I dati sono crittografati end-to-end</span>
                </li>
                <li className="flex items-start gap-2">
                  <Eye className="w-5 h-5 text-primary mt-0.5" />
                  <span>L'accesso e registrato e verificabile</span>
                </li>
                <li className="flex items-start gap-2">
                  <Clock className="w-5 h-5 text-primary mt-0.5" />
                  <span>I log di accesso sono mantenuti per trasparenza</span>
                </li>
              </ul>

              <Tip type="success">
                Puoi allegare file al vault (documenti, immagini, PDF). Anche questi sono
                crittografati e accessibili solo dopo il pagamento.
              </Tip>
            </Section>

            {/* Reputazione */}
            <Section id="reputazione" icon={Star} title="Sistema di Reputazione">
              <p className="text-gray-700 mb-4">
                La reputazione e fondamentale su Zanza. Ogni transazione completata contribuisce
                al tuo punteggio di reputazione.
              </p>

              <h3 className="text-xl font-semibold mb-4">Come Viene Calcolata</h3>
              <div className="space-y-3 mb-6">
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span>Rating medio recensioni</span>
                  <span className="font-semibold">40%</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span>Numero di deal completati</span>
                  <span className="font-semibold">25%</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span>Tasso di successo</span>
                  <span className="font-semibold">20%</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span>Livello KYC</span>
                  <span className="font-semibold">15%</span>
                </div>
              </div>

              <h3 className="text-xl font-semibold mb-4">Livelli KYC</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 border-l-4 border-gray-300 bg-gray-50">
                  <h4 className="font-semibold">NONE</h4>
                  <p className="text-sm text-gray-600">Account base, non verificato</p>
                </div>
                <div className="p-4 border-l-4 border-blue-400 bg-blue-50">
                  <h4 className="font-semibold">BASIC</h4>
                  <p className="text-sm text-gray-600">Email verificata</p>
                </div>
                <div className="p-4 border-l-4 border-green-400 bg-green-50">
                  <h4 className="font-semibold">VERIFIED</h4>
                  <p className="text-sm text-gray-600">Documento di identita verificato</p>
                </div>
                <div className="p-4 border-l-4 border-purple-400 bg-purple-50">
                  <h4 className="font-semibold">ENHANCED</h4>
                  <p className="text-sm text-gray-600">Verifica completa + video chiamata</p>
                </div>
              </div>
            </Section>

            {/* Sicurezza */}
            <Section id="sicurezza" icon={Shield} title="Sicurezza e Privacy">
              <p className="text-gray-700 mb-4">
                La sicurezza e la nostra priorita. Ecco le misure che adottiamo:
              </p>

              <div className="grid md:grid-cols-2 gap-4 mb-6">
                <div className="p-4 border rounded-lg">
                  <h4 className="font-semibold flex items-center gap-2">
                    <Lock className="w-4 h-4 text-primary" />
                    Crittografia AES-256-GCM
                  </h4>
                  <p className="text-sm text-gray-600 mt-1">
                    Standard militare per proteggere i dati del vault
                  </p>
                </div>
                <div className="p-4 border rounded-lg">
                  <h4 className="font-semibold flex items-center gap-2">
                    <Key className="w-4 h-4 text-primary" />
                    Password Argon2id
                  </h4>
                  <p className="text-sm text-gray-600 mt-1">
                    Algoritmo raccomandato OWASP per l'hashing
                  </p>
                </div>
                <div className="p-4 border rounded-lg">
                  <h4 className="font-semibold flex items-center gap-2">
                    <Shield className="w-4 h-4 text-primary" />
                    2FA Disponibile
                  </h4>
                  <p className="text-sm text-gray-600 mt-1">
                    Autenticazione a due fattori con TOTP
                  </p>
                </div>
                <div className="p-4 border rounded-lg">
                  <h4 className="font-semibold flex items-center gap-2">
                    <Euro className="w-4 h-4 text-primary" />
                    Sistema Escrow
                  </h4>
                  <p className="text-sm text-gray-600 mt-1">
                    I fondi sono protetti fino alla conferma
                  </p>
                </div>
              </div>

              <Tip type="warning">
                Attiva sempre l'autenticazione a due fattori (2FA) per proteggere il tuo account!
                Puoi farlo dalle impostazioni del profilo.
              </Tip>
            </Section>

            {/* FAQ */}
            <Section id="faq" icon={HelpCircle} title="Domande Frequenti">
              <div className="space-y-4">
                <details className="group border rounded-lg">
                  <summary className="flex justify-between items-center p-4 cursor-pointer">
                    <span className="font-semibold">Come posso contattare l'assistenza?</span>
                    <ChevronRight className="w-5 h-5 text-gray-400 group-open:rotate-90 transition-transform" />
                  </summary>
                  <p className="px-4 pb-4 text-gray-600">
                    Puoi contattarci via email a support@zanza.it o attraverso la chat integrata
                    in ogni deal.
                  </p>
                </details>

                <details className="group border rounded-lg">
                  <summary className="flex justify-between items-center p-4 cursor-pointer">
                    <span className="font-semibold">Cosa succede se l'informazione non e valida?</span>
                    <ChevronRight className="w-5 h-5 text-gray-400 group-open:rotate-90 transition-transform" />
                  </summary>
                  <p className="px-4 pb-4 text-gray-600">
                    Puoi aprire una disputa entro 48 ore dall'accesso al vault. Un moderatore
                    esaminerà il caso e deciderà se procedere al rimborso.
                  </p>
                </details>

                <details className="group border rounded-lg">
                  <summary className="flex justify-between items-center p-4 cursor-pointer">
                    <span className="font-semibold">Quali sono le commissioni?</span>
                    <ChevronRight className="w-5 h-5 text-gray-400 group-open:rotate-90 transition-transform" />
                  </summary>
                  <p className="px-4 pb-4 text-gray-600">
                    Zanza applica una commissione del 10% sul valore della transazione,
                    trattenuta dal pagamento allo Skilled al momento della finalizzazione.
                  </p>
                </details>

                <details className="group border rounded-lg">
                  <summary className="flex justify-between items-center p-4 cursor-pointer">
                    <span className="font-semibold">Come funziona il sistema escrow?</span>
                    <ChevronRight className="w-5 h-5 text-gray-400 group-open:rotate-90 transition-transform" />
                  </summary>
                  <p className="px-4 pb-4 text-gray-600">
                    Quando lo Scout paga, i fondi vengono trattenuti in escrow. Vengono rilasciati
                    allo Skilled solo dopo che entrambe le parti hanno confermato il buon esito
                    della transazione.
                  </p>
                </details>

                <details className="group border rounded-lg">
                  <summary className="flex justify-between items-center p-4 cursor-pointer">
                    <span className="font-semibold">Posso cancellare il mio account?</span>
                    <ChevronRight className="w-5 h-5 text-gray-400 group-open:rotate-90 transition-transform" />
                  </summary>
                  <p className="px-4 pb-4 text-gray-600">
                    Si, puoi richiedere la cancellazione dalle impostazioni del profilo.
                    Tieni presente che i deal in corso devono essere completati prima della
                    cancellazione.
                  </p>
                </details>

                <details className="group border rounded-lg">
                  <summary className="flex justify-between items-center p-4 cursor-pointer">
                    <span className="font-semibold">Come posso aumentare la mia reputazione?</span>
                    <ChevronRight className="w-5 h-5 text-gray-400 group-open:rotate-90 transition-transform" />
                  </summary>
                  <p className="px-4 pb-4 text-gray-600">
                    Completa il KYC, fornisci informazioni di qualita, rispondi rapidamente
                    e mantieni un alto tasso di soddisfazione dei clienti.
                  </p>
                </details>
              </div>
            </Section>

            {/* Contact */}
            <div className="mt-12 p-6 bg-gradient-to-r from-primary/10 to-purple-100 rounded-xl">
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Hai ancora domande?
              </h3>
              <p className="text-gray-600 mb-4">
                Il nostro team di supporto e pronto ad aiutarti
              </p>
              <a
                href="mailto:support@zanza.it"
                className="inline-flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
              >
                <Mail className="w-4 h-4" />
                Contatta il Supporto
              </a>
            </div>

          </main>
        </div>
      </div>
    </div>
  );
}
