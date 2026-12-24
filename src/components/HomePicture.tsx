/* The living room at night, 640 by 352. Whatever is running lights up, and Stitch sleeps when the server does. */
interface Props { agent: boolean; backup: boolean; movie: boolean; power: boolean; asleep: boolean; minutes: number }

const turn = (degrees: number) => `rotate(${degrees})`

export function HomePicture({ agent, backup, movie, power, asleep, minutes }: Props) {
  return (
    <div className="room" data-dark={!power}>
      <svg className="drawing" viewBox="0 0 640 352" aria-hidden="true">
        <path className="floor" d="M0 284H640V352H0Z" />
        <path className="skirting" d="M0 284H640" />

        <path className="glass" d="M40 26H150V122H40Z" />
        <circle className="moon" cx="118" cy="56" r="13" />
        <path className="stars" d="M58 48h.1M80 78h.1M64 104h.1M134 100h.1" />
        <path d="M40 26H150V122H40ZM95 26V122M40 74H150M32 122H158" />

        <g className="wall-clock" transform="translate(430 66)">
          <circle r="27" />
          <path d="M0 0V-13" transform={turn((10 + minutes / 60) * 30)} />
          <path d="M0 0V-20" transform={turn(minutes * 6)} />
        </g>

        <g data-on={agent}>
          <path className="solid" d="M24 206H190V216H24ZM38 216V304M176 216V304" />
          <path className="solid screen" d="M64 142H150V196H64Z" />
          <path className="solid" d="M58 196H156L168 206H46Z" />
          <path className="face" d="M94 162v8M120 162v8M96 182h22" />
        </g>

        <g data-on={backup}>
          <path className="solid" d="M404 244H434V304H404Z" />
          <path className="cable" d="M386 288H404" />
          <circle className="light" cx="419" cy="258" r="4" />
          <path className="copying" d="M412 276h14M412 288h14" />
        </g>

        <g data-on={power}>
          <path className="solid" d="M254 150H386V304H254Z" />
          <path d="M268 172H338M268 186H338M268 240H372M268 252H372M268 264H372M268 276H372M268 288H372" />
          <circle className="light" cx="362" cy="180" r="7" />
        </g>

        <g data-on={movie}>
          {movie && <path className="glow" d="M456 224L400 352H640V318L610 224Z" />}
          <path className="solid" d="M448 256H620V304H448ZM534 256V304M533 224V256" />
          <path className="solid screen" d="M456 128H610V224H456Z" />
          <path className="play" d="M520 154L552 176L520 198Z" />
        </g>
      </svg>
      {asleep
        ? <img src="./scene/stitch-asleep.webp" alt="" width="495" height="640" loading="lazy" style={{ left: '40.9%', top: '17.6%', width: '18%' }} />
        : <img src="./scene/stitch-sit.webp" alt="" width="720" height="690" loading="lazy" style={{ left: '40.6%', top: '7.6%', width: '21.4%' }} />}
    </div>
  )
}
