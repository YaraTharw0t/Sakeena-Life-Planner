import { Component } from '@angular/core';
import { Routes } from '@angular/router';
import { CoverPage } from './pages/cover-page/cover-page';
import { Goals } from './pages/goals/goals';
import { YearView } from './pages/year-view/year-view';
import { Vision } from './pages/vision/vision';
import { MonthPlan } from './pages/month-plan/month-plan';
import { Habits } from './pages/habits/habits';
import { Budgets } from './pages/budgets/budgets';
import { WeeklyPlanner } from './pages/weekly-planner/weekly-planner';


export const routes: Routes = [

    { path: '', redirectTo: 'cover', pathMatch: 'full' },
    { path: 'cover', component: CoverPage },
    { path: 'goals', component: Goals },
    { path: 'vision', component: Vision },
    { path: 'year-view', component: YearView },
    { path: 'month-plan', component: MonthPlan },
    { path: 'habits', component: Habits },
    { path: 'budgets', component: Budgets },
    { path: 'weekly-planner', component: WeeklyPlanner },

];
