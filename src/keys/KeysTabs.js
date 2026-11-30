/** Keys · Account: the two parts of the keys area after the first page. */
import React from 'react'
import { NavLink } from 'react-router-dom'

const KeysTabs = () => (
  <nav className="k-tabs" aria-label="Keys area">
    <NavLink to="/keys/all" className={({ isActive }) => (isActive ? 'on' : '')}>Keys</NavLink>
    <NavLink to="/keys/account" className={({ isActive }) => (isActive ? 'on' : '')}>Account</NavLink>
  </nav>
)
export default KeysTabs
