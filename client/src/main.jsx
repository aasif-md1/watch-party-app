import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App' 
import './index.css'
import './pages/guide.css'
import './pages/planner.css'

const root = document.getElementById('root')
const app = <BrowserRouter><App /></BrowserRouter>
if (root.hasChildNodes()) ReactDOM.hydrateRoot(root, app)
else ReactDOM.createRoot(root).render(app)
