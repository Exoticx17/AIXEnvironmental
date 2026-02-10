import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Main from './pages/main';

function App() {
  return (
    <div className="App">
      <Router>
      <div className="routes">
        <Routes>
          <Route exact path="/" element={<Main />} />
        </Routes>
      </div>
      </Router>
    </div>
  );
}

export default App;