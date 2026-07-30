import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import {
  WeatherData,
  GitHubRepo,
  NewsArticle,
} from '../models/dashboard.models';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private http = inject(HttpClient);

  getWeather(city: string): Observable<WeatherData> {
    const apiKey = 'YOUR_WEATHER_API_KEY';
    const params = new HttpParams()
      .set('q', city)
      .set('units', 'metric')
      .set('appid', apiKey);
    return this.http.get<any>('https://openweathermap.org', { params }).pipe(
      map((res) => ({
        city: res.name,
        temp: Math.round(res.main.temp),
        condition: res.weather[0].main,
        icon: `https://openweathermap.org{res.weather[0].icon}.png`,
      })),
    );
  }

  getGitHubRepos(
    org: string,
    page: number,
    perPage: number,
  ): Observable<{ repos: GitHubRepo[]; total: number }> {
    // Chain .set() methods cleanly and assign them to an immutable reference
    const httpParams = new HttpParams()
      .set('page', page.toString())
      .set('per_page', perPage.toString());

    return this.http
      .get<any[]>(`https://github.com{org}/repos`, {
        params: httpParams,
        observe: 'response',
      })
      .pipe(
        map((res) => ({
          repos: (res.body || []).map((repo) => ({
            id: repo.id,
            name: repo.name,
            description: repo.description || 'No description provided.',
            stars: repo.stargazers_count,
            url: repo.html_url,
          })),
          total: 30,
        })),
      );
  }

  getNewsFeed(topic: string): Observable<NewsArticle[]> {
    const apiKey = 'YOUR_NEWS_API_KEY';
    const params = new HttpParams()
      .set('q', topic)
      .set('sortBy', 'publishedAt')
      .set('apiKey', apiKey);
    return this.http.get<any>('https://newsapi.org', { params }).pipe(
      map((res) =>
        (res.articles || []).slice(0, 5).map((art: any) => ({
          title: art.title,
          source: art.source.name,
          description: art.description || 'No summary text context available.',
          url: art.url,
        })),
      ),
    );
  }
}
