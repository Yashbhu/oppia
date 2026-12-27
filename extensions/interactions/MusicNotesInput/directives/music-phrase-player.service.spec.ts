// Copyright 2021 The Oppia Authors. All Rights Reserved.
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
 * @fileoverview Unit tests service for the interaction.
 */

import {MusicPhrasePlayerService} from 'interactions/MusicNotesInput/directives/music-phrase-player.service';
import {fakeAsync, flush, TestBed} from '@angular/core/testing';
import {loadPianoSoundfont} from 'third-party-imports/midi-js.import';

describe('MusicPhrasePlayerService', () => {
  let musicPhrasePlayerService: MusicPhrasePlayerService;

  beforeEach(() => {
    musicPhrasePlayerService = TestBed.inject(MusicPhrasePlayerService);

    window.MIDI = {
      // This throws "Type '{ stop: () => void; }' is missing the following
      // properties from type 'MidiPlayer': BPM, currentTime, endTime, playing,
      // and 13 more." We need to suppress this error because we only need the
      // functions given below for testing.
      // @ts-expect-error
      Player: {
        stop: function () {},
      },
      loadPlugin: function (options: unknown) {
        (options as {onsuccess: () => void}).onsuccess();
      },
      chordOn: function () {},
      chordOff: function () {},
    };
  });

  it('should request the piano samples from the current build', async () => {
    const load = spyOn(window.MIDI, 'loadPlugin').and.callThrough();

    await loadPianoSoundfont(true);
    expect(load).toHaveBeenCalledWith(
      jasmine.objectContaining({
        soundfontUrl: '/dist/oppia-angular/midi/examples/soundfont/',
        instrument: 'acoustic_grand_piano',
      })
    );

    await loadPianoSoundfont(false);
    expect(load).toHaveBeenCalledWith(
      jasmine.objectContaining({
        soundfontUrl: '/build/midi/examples/soundfont/',
        instrument: 'acoustic_grand_piano',
      })
    );
  });

  it('should load the soundfont only once across playback requests', fakeAsync(() => {
    const load = spyOn(window.MIDI, 'loadPlugin').and.callThrough();
    expect(load).not.toHaveBeenCalled();
    musicPhrasePlayerService.playMusicPhrase([]);
    musicPhrasePlayerService.playMusicPhrase([]);
    flush();
    expect(load).toHaveBeenCalledTimes(1);
  }));

  it('should retry after the soundfont fails to load', fakeAsync(() => {
    const load = spyOn(window.MIDI, 'loadPlugin').and.callFake(
      (options: unknown) => {
        (options as {onerror: () => void}).onerror();
      }
    );
    const failed = jasmine.createSpy('failed');
    musicPhrasePlayerService.playMusicPhrase([]).catch(failed);
    flush();
    expect(failed).toHaveBeenCalledTimes(1);

    load.and.callThrough();
    musicPhrasePlayerService.playMusicPhrase([]);
    flush();
    expect(load).toHaveBeenCalledTimes(2);
  }));

  it('should play music phrases when user clicks play', fakeAsync(() => {
    spyOn(window.MIDI.Player, 'stop').and.stub();
    let chordOn = spyOn(window.MIDI, 'chordOn').and.stub();
    let chordOff = spyOn(window.MIDI, 'chordOff').and.stub();
    let notes = [
      {
        midiValue: 69,
        duration: 1,
        start: 0,
      },
      {
        midiValue: 71,
        duration: 1,
        start: 1,
      },
    ];

    musicPhrasePlayerService.playMusicPhrase(notes);
    flush();

    expect(MIDI.Player.stop).toHaveBeenCalled();
    expect(chordOn).toHaveBeenCalledTimes(2);
    expect(chordOn.calls.all()[0].args).toEqual([0, [69], 127, 0]);
    expect(chordOn.calls.all()[1].args).toEqual([0, [71], 127, 0]);
    expect(chordOff).toHaveBeenCalledTimes(2);
    expect(chordOff.calls.all()[0].args).toEqual([0, [69], 1]);
    expect(chordOff.calls.all()[1].args).toEqual([0, [71], 1]);
  }));
});
