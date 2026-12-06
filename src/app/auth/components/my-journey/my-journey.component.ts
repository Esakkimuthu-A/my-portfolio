import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy
} from '@angular/core';

import { CommonService } from 'src/app/shared/services/common.service';

import {
  educationContent,
  experienceContent
} from '../../constants/portfolio.constant';

@Component({
  selector: 'app-my-journey',
  templateUrl: './my-journey.component.html',
  styleUrls: ['./my-journey.component.scss']
})
export class MyJourneyComponent implements AfterViewInit, OnDestroy {

  educationDetails = educationContent;
  experienceDetails = experienceContent;

  animatedElements = new Set<Element>();

  private observer!: IntersectionObserver;

  defaultAnimations: Record<string, Keyframe[]> = {
    slideITopFade: [
      { opacity: 0, transform: 'translateY(20px)' },
      { opacity: 1, transform: 'translateY(0px)' }
    ],

    slideInLeftFade: [
      { opacity: 0, transform: 'translateX(100px)' },
      { opacity: 1, transform: 'translateX(0)' }
    ],

    slideInRightFade: [
      { opacity: 0, transform: 'translateX(-100px)' },
      { opacity: 1, transform: 'translateX(0)' }
    ]
  };

  constructor(
    private elementRef: ElementRef,
    public commonService: CommonService
  ) {}

  ngAfterViewInit(): void {
    if (typeof IntersectionObserver !== 'undefined') {
      this.initializeObserver();
    }
  }

  private initializeObserver(): void {

    this.observer = new IntersectionObserver(
      entries => {

        entries.forEach(entry => {

          const element = entry.target;

          const animationName =
            element.getAttribute('data-animation-name') ||
            'slideInLeftFade';

          const animationType =
            element.getAttribute('data-animation');

          const animationTime =
            Number(element.getAttribute('data-animation-time')) || 700;

          const animation =
            this.defaultAnimations[animationName];

          if (!animation) {
            return;
          }

          if (entry.isIntersecting) {

            if (
              animationType === 'in-once' &&
              this.animatedElements.has(element)
            ) {
              return;
            }

            this.animateElement(
              element,
              animation,
              animationTime,
              'normal'
            );

            this.animatedElements.add(element);

            if (animationType === 'in-once') {
              this.observer.unobserve(element);
            }

          } else if (animationType === 'in-out') {

            this.animateElement(
              element,
              animation,
              animationTime,
              'reverse'
            );

          }

        });

      },
      {
        threshold: 0.2
      }
    );

    const elements =
      this.elementRef.nativeElement.querySelectorAll(
        '[data-animation="in"],' +
        '[data-animation="in-out"],' +
        '[data-animation="in-once"]'
      );

    elements.forEach((element: Element) => {
      this.observer.observe(element);
    });
  }

  private animateElement(
    element: Element,
    animation: Keyframe[],
    duration: number,
    direction: PlaybackDirection = 'normal'
  ): void {

    element.animate(animation, {
      duration,
      direction,
      easing: 'ease-out',
      iterations: 1,
      fill: 'both'
    });

  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

}
