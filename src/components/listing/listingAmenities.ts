import {
  CheckCircle,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Trees,
  Video,
  Waves,
  Wind,
} from 'lucide-react'

export const LISTING_AMENITY_ITEMS = [
  { name: 'quintal fechado', label: 'Quintal Murado & Fechado', icon: Trees },
  { name: 'tela de proteção', label: 'Telas em 100% das Janelas', icon: ShieldCheck },
  { name: 'ar-condicionado', label: 'Ambiente Climatizado', icon: Wind },
  { name: 'piscina pet', label: 'Piscina Pet Exclusiva', icon: Waves },
  { name: 'câmeras 24h', label: 'Câmeras 24h com Acesso', icon: Video },
  { name: 'veterinário a 5 min', label: 'Clínica Veterinária a 5 min', icon: Stethoscope },
  { name: 'sem plantas tóxicas', label: 'Zero Plantas Tóxicas', icon: CheckCircle },
  { name: 'sem outros animais', label: 'Sem Outros Animais no Local', icon: Sparkles },
]
