const STORAGE_KEY = 'coralCollimatorProgress';

export class ProgressManager {
  constructor() {
    this.data = this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // Ignore storage errors
    }
    return {
      completedLevels: [],
      bestTimes: {},
      achievements: []
    };
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // Ignore storage errors
    }
  }

  recordLevelComplete(level, elapsedSeconds) {
    if (!this.data.completedLevels.includes(level)) {
      this.data.completedLevels.push(level);
    }

    const prevBest = this.data.bestTimes[level];
    if (prevBest === undefined || elapsedSeconds < prevBest) {
      this.data.bestTimes[level] = elapsedSeconds;
    }

    if (level === 1) this.unlockAchievement('First Light');
    if (level === 2) this.unlockAchievement('Deep Explorer');
    if (elapsedSeconds <= 30) this.unlockAchievement('Speed Diver');

    this.save();
  }

  unlockAchievement(name) {
    if (!this.data.achievements.includes(name)) {
      this.data.achievements.push(name);
      this.save();
    }
  }

  getSummary() {
    return this.data;
  }
}
