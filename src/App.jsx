import { useState } from 'react'
import RoleSelect from './components/RoleSelect'
import About from './components/About'
import HomeScreen from './components/HomeScreen'
import NurseReferral from './flows/NurseReferral'
import NewReferral from './flows/NewReferral'
import PatientUpdate from './flows/PatientUpdate'

export default function App() {
  const [view, setView] = useState('role') // 'role' | 'about' | 'nurse' | 'home' | 'referral' | 'update'

  if (view === 'about') return <About onBack={() => setView('role')} />
  if (view === 'nurse') return <NurseReferral onHome={() => setView('role')} />
  if (view === 'referral') return <NewReferral onHome={() => setView('home')} />
  if (view === 'update') return <PatientUpdate onHome={() => setView('home')} />
  if (view === 'home') {
    return (
      <HomeScreen
        onNewReferral={() => setView('referral')}
        onPatientUpdate={() => setView('update')}
        onSwitchRole={() => setView('role')}
      />
    )
  }
  return (
    <RoleSelect
      onSelectNurse={() => setView('nurse')}
      onSelectResident={() => setView('home')}
      onAbout={() => setView('about')}
    />
  )
}
