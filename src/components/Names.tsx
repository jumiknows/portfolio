import { Fragment } from 'react'

/* A list of names where short ones like scikit-learn and Power BI never break in the middle. */
export function Names({ children }: { children: string }) {
  return children.replace(/([,.]) /g, '$1\n').split('\n').map((name, i) => (
    <Fragment key={name}>{i > 0 && ' '}{/[ -]/.test(name) && name.length <= 20 ? <span className="name">{name}</span> : name}</Fragment>
  ))
}
