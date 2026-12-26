import { openRide } from '../lib/ride'

/* Only shown while the live scene is running, because there's nothing to sit in without it. */
export const RideButton = ({ label = 'Ride with Stitch' }) => <button className="button needs-scene" type="button" onClick={openRide}>{label}</button>
