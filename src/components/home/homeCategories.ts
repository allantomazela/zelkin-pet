import { Heart, Home, ShieldCheck, Stethoscope, Trees, Video, Waves } from 'lucide-react'

export const PET_CATEGORIES = [
  { id: '', label: 'Todas as Acomodações', icon: Home },
  { id: 'Com Quintal Gramado', label: 'Com Quintal Gramado', icon: Trees },
  { id: 'Telas de Proteção', label: 'Telas de Proteção', icon: ShieldCheck },
  { id: 'Sem Outros Animais', label: 'Sem Outros Animais', icon: Heart },
  { id: 'Veterinário 24h Perto', label: 'Veterinário 24h Perto', icon: Stethoscope },
  { id: 'Piscina Pet', label: 'Piscina Pet', icon: Waves },
  { id: 'Câmeras 24h', label: 'Câmeras 24h', icon: Video },
]

export const SPACE_TYPES = [
  { id: 'all', label: 'Todos' },
  { id: 'Hospedagem domiciliar', label: 'Hospedagem Domiciliar' },
  { id: 'Daycare (creche diurna)', label: 'Daycare (Diurno)' },
  { id: 'Casa inteira pet-friendly', label: 'Casa Inteira' },
]
