import { Routes } from '@angular/router';
import { CreatorPageComponent } from './creator/creator-page/creator-page.component';
import { DeveloperPageComponent } from './developer/developer-page/developer-page.component';
import { NotFoundComponent } from './not-found/not-found.component';

export const routes: Routes = [
  { path: '', component: DeveloperPageComponent },
  { path: 'creator', component: CreatorPageComponent },
  { path: 'not-found', component: NotFoundComponent },
  { path: '**', component: NotFoundComponent },
];
