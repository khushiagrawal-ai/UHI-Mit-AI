
# 🌡️ Urban Heat Island Mitigation AI

An AI-powered platform designed to analyze **Urban Heat Island (UHI) effects**, visualize urban climate patterns, and generate intelligent, data-driven mitigation strategies. The platform combines real-time environmental data, machine learning insights, semantic search, and generative AI to help understand and address urban heat challenges.


## 🌆 Overview

Urban Heat Island (UHI) effects occur when urban areas experience significantly higher temperatures than surrounding rural regions due to infrastructure, land-use patterns, reduced vegetation, and heat-absorbing surfaces.

**Urban Heat Island Mitigation AI** provides an interactive platform to analyze urban environmental conditions, explore city-level climate data, and obtain AI-generated recommendations for reducing urban heat.

By integrating **Groq AI, Qdrant Vector Database, real-time weather APIs, and interactive visualizations**, the platform transforms urban climate data into actionable insights.


## 🚀 Features

### 🌡️ Urban Heat Island Analysis
- Monitor temperature patterns across multiple cities.
- Analyze urban environmental and climatic indicators.
- Explore heat-related trends and urban conditions.
- Evaluate factors contributing to urban heat island effects.

### 🤖 AI-Powered Mitigation Strategies
- Generate intelligent urban heat mitigation recommendations using Groq AI.
- Explore strategies for reducing urban temperatures.
- Obtain contextual insights based on environmental and city-level data.
- Ask natural-language questions about urban climate conditions.

### 🗄️ Vector Database & Semantic Search
- Integrated Qdrant Vector Database for storing and retrieving urban climate information.
- Semantic similarity search across environmental datasets.
- Context-aware AI responses using retrieved information.
- Enhanced data exploration through natural-language queries.

### 🌿 Vegetation & Environmental Analysis
- Analyze green-space coverage and vegetation indicators.
- Explore relationships between vegetation and urban temperatures.
- Monitor environmental factors such as humidity and air quality.
- Support data-driven urban sustainability insights.

### 📊 Interactive Dashboard
- Visualize city-level environmental data.
- Explore temperature trends and heat-related patterns.
- View vegetation coverage and environmental indicators.
- Interactive charts and analytical dashboards.

### 📈 ML Performance Monitoring
- Visualize machine learning performance metrics.
- Monitor model evaluation metrics.
- Track analytical performance and system response times.

### 🔮 Predictive & Intelligent Analytics
- Explore predictive analytics for urban heat patterns.
- Support data-driven mitigation planning.
- Combine environmental data and AI-generated insights for analysis.


## 🛠️ Technology Stack

### Frontend
| Technology | Purpose |
|---|---|
| Next.js 14 | React framework and application architecture |
| TypeScript | Type-safe application development |
| Tailwind CSS | Styling and responsive UI |
| Shadcn/ui | Reusable UI components |
| Recharts | Data visualization |

### Backend & AI
| Technology | Purpose |
|---|---|
| Groq API | AI inference and mitigation recommendations |
| Qdrant | Vector database and semantic retrieval |
| Vercel AI SDK | AI integration and streaming workflows |
| OpenWeatherMap API | Real-time weather information |

### Deployment & Infrastructure
| Technology | Purpose |
|---|---|
| Vercel | Cloud deployment |
| Edge Runtime | Lightweight, low-latency execution |


## 🏗️ System Architecture

The platform integrates environmental data sources, vector-based retrieval, AI inference, and visualization into a unified workflow.

1. **Data Collection:** Collect environmental and city-level climate information.
2. **Data Storage:** Store structured and contextual urban climate data.
3. **Vector Retrieval:** Use Qdrant to retrieve semantically relevant information.
4. **AI Processing:** Use Groq AI to process contextual information and generate responses.
5. **Analysis:** Generate insights and mitigation recommendations.
6. **Visualization:** Display environmental trends and analytical results through interactive dashboards.


## 📋 Prerequisites

Ensure you have the following installed:

- Node.js 18+
- npm or Yarn
- Groq API Key
- Qdrant Database Instance
- OpenWeatherMap API Key (optional)



## ⚙️ Installation & Setup

### 1. Clone the Repository

``` bash  git clone https://github.com/khushiagrawal-ai/UHI-Mit-AI.git
cd UHI-Mit-AI
```

### 2. Install Dependencies

Using npm:

```bash
npm install
```

Or using Yarn:

```bash
yarn install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the project root.

```env
# Groq AI
GROQ_API_KEY=your_groq_api_key

# Qdrant Vector Database
QDRANT_URL=your_qdrant_instance_url
QDRANT_API_KEY=your_qdrant_api_key

# OpenWeatherMap (Optional)
OPENWEATHERMAP_API_KEY=your_openweather_api_key

# Development Configuration (Optional)
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000
```

> Never commit your API keys or `.env.local` file to GitHub.

### 4. Run the Development Server

Using npm:

```bash
npm run dev
```

Or Yarn:

```bash
yarn dev
```

Open your browser and navigate to:

```text
http://localhost:3000
```

---

## 🗄️ Qdrant Database Setup

### Configure Qdrant

1. Create a Qdrant instance using Qdrant Cloud or a self-hosted deployment.
2. Create a collection named `Urban heat island`.
3. Configure the vector dimensions according to the embedding model being used.
4. Upload your urban climate and environmental dataset.
5. Configure your Qdrant URL and API key in `.env.local`.

> **Note:** The vector dimensions must match the embedding model used to generate your vectors. A dimension of 1536 should only be used when compatible with your embedding model.

### Sample Dataset Structure

```json
{
  "city": "New York",
  "temperature": 28.5,
  "humidity": 65,
  "air_quality": 85,
  "population_density": 10500,
  "green_space_ratio": 0.15,
  "elevation": 10,
  "land_cover": "urban",
  "content": "Detailed city climate analysis..."
}
```

---

## 💻 Usage

### 1. Urban Heat Island Dashboard

- Explore environmental conditions across cities.
- Monitor temperature patterns.
- Analyze urban environmental indicators.
- Visualize heat-related trends.

### 2. AI Assistant

Interact with the AI assistant using natural-language queries.

Example queries:

- Which cities have the highest temperatures?
- Show me cities with good air quality and low heat impact.
- What mitigation strategies work best for high-density urban areas?
- Find cities with effective vegetation coverage.
- How can urban vegetation help reduce heat island effects?

### 3. Mitigation Strategies

- Generate AI-powered heat mitigation recommendations.
- Explore urban sustainability strategies.
- Analyze potential environmental interventions.
- Review implementation approaches and expected benefits.

### 4. ML Performance Dashboard

- Monitor model performance metrics.
- Visualize analytical results.
- Explore model evaluation indicators.
- Monitor system performance.

---

## 🔌 API Endpoints

### Core APIs

| Endpoint | Method | Description |
|---|---|---|
| `/api/qdrant/chat` | POST | AI chat with Qdrant integration |
| `/api/groq/chat` | POST | Direct Groq AI communication |
| `/api/qdrant/query` | GET | Vector similarity search |
| `/api/analyze-uhi` | POST | Urban heat island analysis |

### Data APIs

| Endpoint | Method | Description |
|---|---|---|
| `/api/weather/current` | GET | Retrieve current weather data |
| `/api/mitigation-strategies` | GET | Retrieve mitigation strategies |
| `/api/chat-dataset` | POST | Interact with the climate dataset |

---

## 🧩 Key Components

### Dashboard Components

- `TemperatureOverview` – Temperature monitoring and overview.
- `HeatMapVisualization` – Interactive heat-related visualization.
- `VegetationCoverage` – Vegetation and green-space analysis.
- `CityMitigationStrategies` – Mitigation recommendations.

### AI Components

- `QdrantAIAssistant` – AI assistant with vector database integration.
- `GroqChatInterface` – Direct AI communication interface.
- `MLPerformanceDashboard` – Machine learning performance visualization.

---

## 🚀 Deployment

### Deploying to Vercel

1. Push your repository to GitHub.
2. Connect the repository to Vercel.
3. Configure the required environment variables.
4. Deploy the application.
5. Verify the deployment and API integrations.

### Production Environment Variables

Configure the following variables in your deployment environment:

```env
GROQ_API_KEY
QDRANT_URL
QDRANT_API_KEY
OPENWEATHERMAP_API_KEY
```

---

## 🔒 Security

- Secure API key management through environment variables.
- Input validation and sanitization.
- Rate limiting for AI endpoints.
- Secure API configurations.
- Avoid exposing sensitive credentials in client-side code.

---

## 📈 Performance Goals

| Metric | Target |
|---|---|
| AI Query Response Time | < 2 seconds |
| Vector Search Latency | < 500 ms |
| Architecture | Serverless |
| Deployment | Edge-compatible infrastructure |

> These are intended performance targets and should be interpreted as measured results only if benchmarked in the deployed environment.

---

## 🗺️ Roadmap

- [ ] Multi-language support
- [ ] Advanced ML model training interface
- [ ] Real-time collaboration
- [ ] Mobile application
- [ ] Integration with additional weather APIs
- [ ] Advanced data visualization
- [ ] Improved predictive analytics

---

## 🤝 Contributing

Contributions are welcome!

1. Fork the repository.
2. Create a feature branch.

   ```bash
   git checkout -b feature/amazing-feature
   ```

3. Commit your changes.

   ```bash
   git commit -m "Add amazing feature"
   ```

4. Push your branch.

   ```bash
   git push origin feature/amazing-feature
   ```

5. Open a Pull Request.

### Development Guidelines

- Follow TypeScript best practices.
- Use Tailwind CSS for styling.
- Write and maintain tests.
- Update documentation when introducing new features.

---

## 📄 License

This project is licensed under the MIT License. See the `LICENSE` file for details.

---

## 🙏 Acknowledgments

- [Groq](https://groq.com/) – AI inference infrastructure.
- [Qdrant](https://qdrant.tech/) – Vector database and semantic search.
- [Vercel](https://vercel.com/) – Application deployment and infrastructure.
- [OpenWeatherMap](https://openweathermap.org/) – Weather data and APIs.

---

## 📬 Contact

For questions, feedback, or collaboration:

Email:khushi26124@gmail.com

If you encounter any issues, feel free to open an issue in this repository.


<p align="center">
  Built to explore the intersection of AI, urban sustainability, and climate intelligence 🌱
</p>
