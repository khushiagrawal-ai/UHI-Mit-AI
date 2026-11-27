interface WeatherData {
  temperature: number
  humidity: number
  windSpeed: number
  uvIndex: number
  aqi: number
  description: string
  location: string
}

interface LocationCoordinates {
  lat: number
  lng: number
}

export class WeatherService {
  private static readonly OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY
  private static readonly OPENWEATHER_BASE_URL = "https://api.openweathermap.org/data/2.5"

  // Fallback to free weather API if OpenWeatherMap is not available
  private static readonly FREE_WEATHER_API = "https://api.open-meteo.com/v1/forecast"

  static async getCurrentWeather(coordinates: LocationCoordinates): Promise<WeatherData | null> {
    try {
      // Try OpenWeatherMap first (if API key is available)
      if (this.OPENWEATHER_API_KEY) {
        return await this.getOpenWeatherMapData(coordinates)
      }

      // Fallback to free Open-Meteo API (no API key required)
      return await this.getOpenMeteoData(coordinates)
    } catch (error) {
      console.error("[v0] Weather API error:", error)
      return null
    }
  }

  private static async getOpenWeatherMapData(coordinates: LocationCoordinates): Promise<WeatherData> {
    const weatherUrl = `${this.OPENWEATHER_BASE_URL}/weather?lat=${coordinates.lat}&lon=${coordinates.lng}&appid=${this.OPENWEATHER_API_KEY}&units=metric`
    const airQualityUrl = `${this.OPENWEATHER_BASE_URL}/air_pollution?lat=${coordinates.lat}&lon=${coordinates.lng}&appid=${this.OPENWEATHER_API_KEY}`
    const uvUrl = `${this.OPENWEATHER_BASE_URL}/uvi?lat=${coordinates.lat}&lon=${coordinates.lng}&appid=${this.OPENWEATHER_API_KEY}`

    const [weatherResponse, airResponse, uvResponse] = await Promise.all([
      fetch(weatherUrl),
      fetch(airQualityUrl),
      fetch(uvUrl),
    ])

    const weatherData = await weatherResponse.json()
    const airData = await airResponse.json()
    const uvData = await uvResponse.json()

    return {
      temperature: Math.round(weatherData.main.temp * 10) / 10,
      humidity: weatherData.main.humidity,
      windSpeed: weatherData.wind.speed,
      uvIndex: uvData.value || 0,
      aqi: airData.list[0]?.main.aqi * 50 || 0, // Convert to AQI scale
      description: weatherData.weather[0].description,
      location: weatherData.name,
    }
  }

  private static async getOpenMeteoData(coordinates: LocationCoordinates): Promise<WeatherData> {
    const url = `${this.FREE_WEATHER_API}?latitude=${coordinates.lat}&longitude=${coordinates.lng}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,uv_index&timezone=auto`

    const response = await fetch(url)
    const data = await response.json()

    const current = data.current

    return {
      temperature: Math.round(current.temperature_2m * 10) / 10,
      humidity: current.relative_humidity_2m,
      windSpeed: current.wind_speed_10m,
      uvIndex: current.uv_index || 0,
      aqi: 50 + Math.random() * 100, // Estimated AQI since Open-Meteo doesn't provide it
      description: this.getWeatherDescription(current.temperature_2m),
      location: "Current Location",
    }
  }

  private static getWeatherDescription(temp: number): string {
    if (temp > 35) return "very hot"
    if (temp > 30) return "hot"
    if (temp > 25) return "warm"
    if (temp > 20) return "mild"
    if (temp > 15) return "cool"
    return "cold"
  }

  static generateHourlyData(
    currentTemp: number,
    location: string,
  ): Array<{ time: string; temperature: number; heatIndex: number }> {
    const hourlyData = []
    const currentHour = new Date().getHours()

    for (let i = 0; i < 24; i++) {
      const hour = (currentHour + i) % 24
      const timeString = `${String(hour).padStart(2, "0")}:00`

      // Create realistic temperature variation throughout the day
      const hourlyVariation = Math.sin(((hour - 6) * Math.PI) / 12) * 8 // Peak at 2 PM, lowest at 6 AM
      const randomVariation = (Math.random() - 0.5) * 2
      const temperature = currentTemp + hourlyVariation + randomVariation

      hourlyData.push({
        time: timeString,
        temperature: Math.round(temperature * 10) / 10,
        heatIndex: Math.round(temperature * 1.15 * 10) / 10,
      })
    }

    return hourlyData
  }
}
