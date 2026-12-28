import { useState } from 'react'
import 'bootstrap/dist/css/bootstrap.min.css';
import "bootstrap-icons/font/bootstrap-icons.css";
// import Login from './components/Login';
import PaginaPrincipal from './components/PaginaPrincipal';
import "./styles.css"

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
    <section className='bg-dark vh-100'>
      {/* <Login></Login> */}
      <PaginaPrincipal></PaginaPrincipal>
    </section>
    </>
  )
}

export default App
