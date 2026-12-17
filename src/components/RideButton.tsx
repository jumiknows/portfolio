import { openRide } from '../lib/ride'

/* Only shown while the live scene is running, because there's nothing to sit in without it. */
export const RideButton = () => <button className="button needs-scene" type="button" onClick={openRide}>Ride with Stitch</button>
