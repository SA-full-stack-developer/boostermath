import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { injectKeptWhileNavigating } from './kept-while-navigating';

describe('injectKeptWhileNavigating', () => {
  const setup = () => {
    const source = signal<string | undefined>('first');
    const navigation = signal<object | null>(null);
    TestBed.configureTestingModule({
      providers: [{ provide: Router, useValue: { currentNavigation: navigation } }],
    });
    const kept = TestBed.runInInjectionContext(() => injectKeptWhileNavigating(() => source()));
    return { source, navigation, kept };
  };

  it('follows the source and keeps nothing while it has a value', () => {
    const { source, kept } = setup();
    expect(kept.value()).toBe('first');
    source.set('second');
    expect(kept.value()).toBe('second');
    expect(kept.isKept()).toBe(false);
  });

  it('keeps the last value when the source empties during a navigation', () => {
    const { source, navigation, kept } = setup();
    expect(kept.value()).toBe('first');
    navigation.set({});
    source.set(undefined);
    expect(kept.value()).toBe('first');
    expect(kept.isKept()).toBe(true);
  });

  it('lets the value go when the source empties without a navigation', () => {
    const { source, kept } = setup();
    expect(kept.value()).toBe('first');
    source.set(undefined);
    expect(kept.value()).toBeUndefined();
    expect(kept.isKept()).toBe(false);
  });

  it('lets the kept value go when the navigation ends', () => {
    const { source, navigation, kept } = setup();
    expect(kept.value()).toBe('first');
    navigation.set({});
    source.set(undefined);
    expect(kept.value()).toBe('first');
    navigation.set(null);
    expect(kept.value()).toBeUndefined();
    expect(kept.isKept()).toBe(false);
  });

  it('has nothing to keep when it never had a value', () => {
    const { source, navigation, kept } = setup();
    source.set(undefined);
    expect(kept.value()).toBeUndefined();
    navigation.set({});
    expect(kept.value()).toBeUndefined();
    expect(kept.isKept()).toBe(false);
  });
});
