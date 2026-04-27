"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.DealStatusBadge = DealStatusBadge;
const React = __importStar(require("react"));
const lucide_react_1 = require("lucide-react");
const cn_1 = require("../utils/cn");
const badge_1 = require("./badge");
const statusConfig = {
    INTEREST_MANIFESTED: {
        label: 'Interesse',
        icon: lucide_react_1.MessageSquare,
        variant: 'draft',
        description: "Lo Scout ha manifestato interesse per l'annuncio",
    },
    TERMS_PROPOSED: {
        label: 'Proposta',
        icon: lucide_react_1.FileText,
        variant: 'pending',
        description: 'È stata inviata una proposta economica',
    },
    TERMS_ACCEPTED: {
        label: 'Accettato',
        icon: lucide_react_1.CheckCircle,
        variant: 'active',
        description: 'I termini sono stati accettati da entrambe le parti',
    },
    CONTRACT_PENDING: {
        label: 'Contratto',
        icon: lucide_react_1.FileText,
        variant: 'pending',
        description: 'Il contratto è in attesa di firma',
    },
    CONTRACT_SIGNED: {
        label: 'Firmato',
        icon: lucide_react_1.CheckCircle,
        variant: 'active',
        description: 'Il contratto è stato firmato',
    },
    ESCROWED: {
        label: 'In Escrow',
        icon: lucide_react_1.CreditCard,
        variant: 'active',
        description: "Il pagamento è stato depositato nell'escrow",
    },
    OUTCOME_PENDING: {
        label: 'Esito pendente',
        icon: lucide_react_1.Clock,
        variant: 'pending',
        description: 'In attesa di conferma esito',
    },
    OUTCOME_CONFIRMED: {
        label: 'Esito confermato',
        icon: lucide_react_1.CheckCircle,
        variant: 'active',
        description: "L'esito è stato confermato",
    },
    COMPLETED: {
        label: 'Completato',
        icon: lucide_react_1.CheckCircle,
        variant: 'completed',
        description: "L'affare è stato completato con successo",
    },
    DISPUTED: {
        label: 'In disputa',
        icon: lucide_react_1.Flag,
        variant: 'disputed',
        description: 'È stata aperta una disputa',
    },
    REFUNDED: {
        label: 'Rimborsato',
        icon: lucide_react_1.RefreshCw,
        variant: 'warning',
        description: 'Il pagamento è stato rimborsato',
    },
    REJECTED: {
        label: 'Rifiutato',
        icon: lucide_react_1.XCircle,
        variant: 'rejected',
        description: "L'affare è stato rifiutato",
    },
    EXPIRED: {
        label: 'Scaduto',
        icon: lucide_react_1.AlertTriangle,
        variant: 'rejected',
        description: "L'affare è scaduto",
    },
};
function DealStatusBadge({ status, showIcon = true, showDescription = false, size = 'md', className }) {
    const config = statusConfig[status];
    const Icon = config.icon;
    const sizeClasses = {
        sm: 'text-xs px-2 py-0.5',
        md: 'text-sm px-2.5 py-0.5',
        lg: 'text-base px-3 py-1',
    };
    const iconSizes = {
        sm: 'h-3 w-3',
        md: 'h-3.5 w-3.5',
        lg: 'h-4 w-4',
    };
    return (<div className={(0, cn_1.cn)('inline-flex flex-col', className)}>
      <badge_1.Badge variant={config.variant} className={(0, cn_1.cn)(sizeClasses[size], 'gap-1.5')}>
        {showIcon && <Icon className={iconSizes[size]}/>}
        {config.label}
      </badge_1.Badge>
      {showDescription && <span className="mt-1 text-xs text-muted-foreground">{config.description}</span>}
    </div>);
}
//# sourceMappingURL=deal-status-badge.js.map