import type { CSSProperties } from 'react'
import { Fire, Pick, Washington } from '../components/Washington'
import { days, fires, type Square } from '../lib/wildfire'
import { root, type Note } from './NotePage'

const repo = 'https://github.com/jumiknows/dubhacks-2026'
const report = `${repo}/blob/main/research/results/wa-discovery-nextday-v1/report.md`

const picked = [...new Map(days.flatMap((day) => day.picks).map((at): [string, Square] => [at.join(), at])).values()]

/* From metrics.json next to the report. `low` and `high` are the 95% intervals. */
const models = [
  { name: 'Counting past fires', caught: 5, low: 4.1, high: 6.1 },
  { name: 'Gradient boosting', caught: 8.9, low: 7.9, high: 10 },
  { name: 'Nearest neighbours', caught: 9, low: 7.8, high: 10.4 },
  { name: 'Random forest', caught: 9.5, low: 8.4, high: 10.7 },
  { name: 'Logistic regression', caught: 9.8, low: 8.7, high: 11 },
]

function Models() {
  return (
    <figure className="models">
      <p><b>Fires caught with 20 squares a day, 2023 and 2024</b></p>
      <ul>
        {models.map(({ name, caught, low, high }) => (
          <li key={name}>
            <span>{name}</span>
            <span className="track" aria-hidden="true" style={{ '--caught': caught, '--low': low, '--high': high } as CSSProperties}><span /></span>
            <b>{caught.toFixed(1)}%</b>
          </li>
        ))}
      </ul>
      <p className="ends" aria-hidden="true"><span>0%</span><span>6%</span><span>12%</span></p>
      <figcaption>The line around each dot shows how far luck could have moved it. That’s the 95% interval</figcaption>
    </figure>
  )
}

export const wildfire: Note = {
  slug: '0-for-23',
  title: 'My wildfire model went 0 for 23',
  summary: 'What one bad week can tell you, and what it can’t.',
  date: 'December 2026',
  still: 'low',
  body: (
    <>
      <p>At DubHacks this October I trained a model that guesses where the next wildfires in Washington will start. It cuts the state into 1,751 squares, each 10 km wide, and gives every square a score. When I test it, it gets to pick 20 squares a day.</p>
      <p>In December I went back and checked it against a real week, October 10 to 16. There were 23 wildfires, and it caught none.</p>
      <figure className="week">
        <div><div className="map" role="img" aria-label="Map of Washington. The squares my model picked bunch up around Spokane and the Yakima Valley. The 23 fires are spread across the state, and none of them is inside a picked square.">
          <Washington>
            {picked.map((at) => <Pick key={at.join()} at={at} />)}
            {fires.map((at) => <Fire key={at.join()} at={at} />)}
          </Washington>
        </div></div>
        <figcaption>Every square it picked that week is yellow. The dots are the {fires.length} fires</figcaption>
      </figure>

      <h2>Is it broken, or did it have a bad week?</h2>
      <p>I wanted to blame bad luck, so I checked if I was allowed to. On two years of tests it caught about 1 fire in 10. With 23 fires, that’s 2 in a normal week. But you can roll a die ten times and never see a six, and for this model a week with nothing should come up about one time in ten.</p>
      <p>So an empty week doesn’t prove it’s broken, and it doesn’t prove it works either. If this was the only week I ever looked at, I would have thrown it out. If it had caught four, I would have bragged about it. Either way I’d have been fooled by 23 fires.</p>

      <h2>What two years say</h2>
      <p>The real test was 2023 and 2024, two years it had never seen. That’s 1.28 million squares to judge, counting each one once a day, and only 1 in 395 had a fire.</p>
      <Models />
      <p>There’s no machine learning in the first row. It counts where fires started in past years at that time of year, and it already catches 5%. Everything I trained caught nearly twice as many.</p>
      <p>The four models are so close that the lines around them overlap. I can’t tell you which one is best, so I won’t pretend to.</p>

      <h2>It mostly remembers</h2>
      <p>I thought NASA’s heat and weather data would do most of the work. So I trained the random forest again without any of it, and it caught 9.8%. With all of it, it caught 9.9%. Those two had their own runs, so they’re a little off the 9.5% above.</p>
      <p>What it leans on is memory. It made 140 picks that week, and the biggest reason behind every one of them was that fires had started in that square or right beside it before. That’s why it keeps watching Spokane and the Yakima Valley.</p>
      <p>At least 20 of the 23 fires that week were started by people. So I think a model that remembers where fires start is mostly remembering where people are.</p>

      <h2>It was close</h2>
      <p>The misses weren’t random. Six of the 23 fires started in the model’s top 100 squares for that day. That’s a quarter of the fires in less than 6% of the state. It was looking in the right places and ran out of picks.</p>
      <p>Then, the day after the week ended, a fire started in the square it had just ranked second.</p>

      <h2>How I tried not to fool myself</h2>
      <ul>
        <li>It learned from 2013 to 2020. I tuned it on 2021 and 2022, and I scored it on 2023 and 2024 once.</li>
        <li>It only uses what was known the day before. One of the tests slips in data from the future and checks that nothing changes.</li>
        <li>The first full run crashed after it had scored the test years, because one model couldn’t be saved. I fixed that, ran the same code again and got the same numbers. Nothing was tuned after I’d seen the answers.</li>
      </ul>

      <h2>Please don’t use it for real fires</h2>
      <p>The weather data is published after the day it describes, so this can’t warn anyone about tomorrow. Some of the satellite data for this week was missing too. And when a square has no fire in the records, that only means nobody reported one.</p>
      <p>If I keep going, I’ll score a whole season instead of a week, and give it points for being close. Missing by one square and missing by 300 km shouldn’t count the same.</p>
      <p>If you think you can do better, I put the same week on my site. You get 20 squares too.</p>

      <p className="links">
        <a className="link" href={`${root}#wildfire-model`}>Beat my model</a>
        <a className="link" href={report}>The full report</a>
        <a className="link" href="https://github.com/jumiknows/portfolio/tree/main/wildfire">The fires and the script</a>
        <a className="link" href={repo}>ESPER code</a>
      </p>
    </>
  ),
}
