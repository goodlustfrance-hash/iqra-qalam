import { Header } from '@/components/Header'
import Reader from './Reader'

export const metadata = {
  title: 'Al-Ma’thourât — Iqra & Qalam',
  description: 'Invocations du matin et du soir avec phonétique, récitation arabe et écoute mot à mot.',
}

export default function MathouratPage() {
  return <><Header /><Reader /></>
}
