import type { ReactNode } from 'react'

/* A gap between sheets where you can see the fall. The facts sit on strips of payload tape. */
export function Altitude({ km, title, children, id, flyer, action }: { km: number; title: string; children: ReactNode; id?: string; flyer?: boolean; action?: ReactNode }) {
  return (
    <div className="altitude" id={id} data-km={km} data-view="open">
      {flyer && <img className="flyer" src="./scene/ernest-fly.webp" alt="Ernest with his arms spread wide, as if he’s skydiving" width="760" height="647" loading="lazy" />}
      <p className="tape"><span>{title}</span></p>
      <p className="tape tape-small"><span>{children}</span></p>
      {action}
    </div>
  )
}
