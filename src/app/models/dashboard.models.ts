export interface WeatherData {
  city: string;
  temp: number;
  condition: string;
  icon: string;
}

export interface GitHubRepo {
  id: number;
  name: string;
  description: string;
  stars: number;
  url: string;
}

export interface NewsArticle {
  title: string;
  source: string;
  description: string;
  url: string;
}
