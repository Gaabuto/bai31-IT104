import { RouterProvider } from 'react-router'
import { routers } from './routers/Router'
import 'bootstrap/dist/css/bootstrap.min.css';
export default function App() {
  return (
    <div>
      <RouterProvider router={routers}></RouterProvider>
    </div>
  )
}
