export interface FearGreedData { value: number; label: string }

export async function fetchFearGreed(): Promise<FearGreedData> {
  const res = await fetch('https://api.alternative.me/fng/')
  if (!res.ok) throw new Error('Fear & Greed API error')
  const data = await res.json()
  return {
    value: parseInt(data.data[0].value, 10),
    label: data.data[0].value_classification,
  }
}
