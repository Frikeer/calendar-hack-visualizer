import { describe, expect, it } from 'vitest'
import { classifyActivity, intensityOf } from './activity'
import { workoutParts } from './segments'

function parts(title: string) {
  const type = classifyActivity(title)
  return workoutParts({ title, type, intensity: intensityOf(type) })
}

describe('workoutParts', () => {
  it('reads minutes at LT pace', () => {
    expect(parts('LT 13-14 km with 20-25 minutes at LT pace')).toEqual({
      efforts: [{ intensity: 'threshold', minutes: { min: 20, max: 25 } }],
      baseIntensity: 'easy',
    })
  })

  it('reads km at marathon pace with the rest at endurance pace, including dress rehearsals', () => {
    expect(parts('Marathon-pace run 27-29 km with 23 km at marathon pace')).toEqual({
      efforts: [{ intensity: 'marathon-pace', km: { min: 23, max: 23 } }],
      baseIntensity: 'endurance',
    })
    expect(parts('Dress rehearsal 8-10 km with 3 km at marathon pace').efforts).toEqual([
      { intensity: 'marathon-pace', km: { min: 3, max: 3 } },
    ])
  })

  it('reads VO₂max intervals in km and m, even in truncated titles', () => {
    expect(parts('VO₂max 14-16 km with 5 x 1 km at 5K race pace; jog 50-90% interval').efforts).toEqual([
      { intensity: 'speed', km: { min: 5, max: 5 } },
    ])
    expect(parts('VO₂max 13-14 km with 6 x 600 m at 5K race pace; jog 50-90% interva').efforts).toEqual([
      { intensity: 'speed', km: { min: 3.6, max: 3.6 } },
    ])
    expect(parts('VO₂max 13-14 km with 5 x 600m at 5k race pace; jog 50-90% interval').efforts).toEqual([
      { intensity: 'speed', km: { min: 3, max: 3 } },
    ])
  })

  it('reads tune-up race distance, and runs the goal marathon at marathon pace', () => {
    expect(parts('8K-15K tune-up race (total 16-21 km)')).toEqual({
      efforts: [{ intensity: 'race', km: { min: 8, max: 15 } }],
      baseIntensity: 'easy',
    })
    expect(parts('Goal Marathon')).toEqual({ efforts: [], baseIntensity: 'marathon-pace' })
  })

  it('runs easy and endurance workouts at their own intensity', () => {
    expect(parts('Recovery 6-8 km')).toEqual({ efforts: [], baseIntensity: 'easy' })
    expect(parts('Long run 31-34 km')).toEqual({ efforts: [], baseIntensity: 'endurance' })
  })

  it('counts hill sprints and strides (15 s each) as speed', () => {
    expect(parts('Gen-aerobic + speed 13-14 km with 6 x 10 sec hill sprints + 8 X 100 m strides')).toEqual({
      efforts: [
        { intensity: 'speed', minutes: { min: 1, max: 1 } },
        { intensity: 'speed', minutes: { min: 2, max: 2 } },
      ],
      baseIntensity: 'easy',
    })
    expect(parts('Recovery + speed 6-8 km with 6 x 100 m strides')).toEqual({
      efforts: [{ intensity: 'speed', minutes: { min: 1.5, max: 1.5 } }],
      baseIntensity: 'easy',
    })
  })

  it('falls back to the whole workout at its intensity when the effort is missing', () => {
    expect(parts('LT 13-14 km')).toEqual({ efforts: [], baseIntensity: 'threshold' })
  })
})
