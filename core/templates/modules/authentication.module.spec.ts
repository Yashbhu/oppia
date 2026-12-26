// Copyright 2026 The Oppia Authors. All Rights Reserved.
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//      http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS-IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

/**
 * @fileoverview Tests for the Firebase providers on authentication routes.
 */

import {TestBed} from '@angular/core/testing';
import {AngularFireAuth, USE_EMULATOR} from '@angular/fire/compat/auth';
import {AuthBackendApiService} from 'services/auth-backend-api.service';
import {AuthService} from 'services/auth.service';
import {AuthenticationModule} from './authentication.module';

describe('Authentication module', () => {
  it('should end both the Firebase and Oppia sessions on logout', async () => {
    const firebaseAuth = jasmine.createSpyObj<AngularFireAuth>(['signOut']);
    const backend = jasmine.createSpyObj<AuthBackendApiService>([
      'endSessionAsync',
    ]);
    firebaseAuth.signOut.and.returnValue(Promise.resolve());
    backend.endSessionAsync.and.returnValue(Promise.resolve());
    TestBed.configureTestingModule({
      imports: [AuthenticationModule],
      providers: [
        {provide: AngularFireAuth, useValue: firebaseAuth},
        {provide: AuthBackendApiService, useValue: backend},
      ],
    });

    expect(TestBed.inject(USE_EMULATOR)).toEqual(
      AuthService.firebaseEmulatorConfig
    );
    await TestBed.inject(AuthService).signOutAsync();

    expect(firebaseAuth.signOut).toHaveBeenCalledTimes(1);
    expect(backend.endSessionAsync).toHaveBeenCalledTimes(1);
  });
});
