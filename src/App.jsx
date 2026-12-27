import { useState } from 'react'
import 'bootstrap/dist/css/bootstrap.min.css';
import Login from './components/Login';
import "./styles.css"
import BarraDeNavegacion from './components/BarraDeNavegacion';

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
    <section className='bg-dark vh-100'>
      <BarraDeNavegacion></BarraDeNavegacion>
      <Login></Login>
    </section>
    </>
  )
}

export default App
