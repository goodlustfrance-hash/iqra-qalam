import { LearningProvider } from '@/store/LearningProvider'

export default function Layout({children}:{children:React.ReactNode}) {
  return <LearningProvider>{children}</LearningProvider>
}
