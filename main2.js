const slider = (function(){
    
    const state = {
        duration: 0,
        mode: 'play',
        numberOfSlides: 0,
        elements: {
            container: null,
            list: null,
            points: {
                container: null,
                items: null,
            },
            buttons: {
                prev: null,
                next: null,
                play: null,
            }
        },
        currentIndex: 0,
        
        setDuration(duration = 1000) {
            this.duration = duration;
        },
        increaseIndex() {
            return ++this.currentIndex;
        },
        decreaseIndex() {
            return --this.currentIndex;
        },
        getIndex() {
            return this.currentIndex;
        },
        setIndex(index) {
            this.currentIndex = index;
            return this.currentIndex;
        },

        setElements({container, items}) {
            this.elements.container = document.querySelector(container);
            this.elements.items = document.querySelectorAll(items)
        },
        setNumberOfSlides() {
            this.numberOfSlides = this.elements.items.length;
        },
        initElements() {
            this.elements.list = document.getElementById('slider-list');
            this.elements.buttons.prev = document.getElementById('slider-prev');
            this.elements.buttons.next = document.getElementById('slider-next');
            this.elements.buttons.play = document.getElementById('slider-play');
            this.elements.points.container = document.getElementById('slider-points');
            
            // this.setElements(this.elements);
            this.setNumberOfSlides();
            this.generatePoints();
        },
        generatePoints() {
            const pointsTemplate = new Array(this.numberOfSlides)
            .fill(0)
            .reduce((template, _, index) => {
                    return `${template}<span data-index='${index}'></span>`;
                }, '');


            this.elements.points.container.innerHTML = pointsTemplate;
            this.elements.points.items = this.elements.points.container.children;
        },
        toggleMode() {
            this.mode = this.mode === 'play' ? 'pause' : 'play';

            return this.mode;
        }

    };
    
     

    const events = (function() {
        let prev = null;
        let next = null;
        let timer = null;
        let play = null;
        let points = null;
        let slides = null;
       
        let prevFn = null;
        let nextFn = null;
        let playFn = null;
        let pointsFn = null;

        let mousedownFn = null;
        let mouseupFn = null;

        const clickEvents = {
            onPrev(handlePrev) {
                prevFn = handlePrev;
                prev.addEventListener('click', prevFn);
            },
            onNext(handleNext) {
                nextFn = handleNext;
                next.addEventListener('click', nextFn);
            },
            onPlay(handlePlay) {
                playFn = () => {
                    handlePlay(state.toggleMode())
                };
                play.addEventListener('click', playFn);

            },
            onPoint(handlePoint) {
                pointsFn = (event) => {
                    event.target.closest('span') && handlePoint(event.target.dataset.index)
                };
                points.container.addEventListener('click', pointsFn);
            }
        };

        const intervalEvents = {
            start(handleInterval, duration) {
                timer = setInterval(handleInterval,duration);
            },
            stop() {
                clearInterval(timer);
            },
        };

        const swipesEvents = (swipes) => {
            let startPositionX = 0;
            const getX = (e) => e.offsetX || e.changedTouches?.[0].pageX;

            mousedownFn = (e) => {
                e.preventDefault();

                startPositionX = getX(e);
            };

            mouseupFn = (e) => {
                e.preventDefault();

                getX(e) < startPositionX
                    ? swipes.toLeft()
                    : swipes.toRight();

                startPositionX = 0;
            };

            state.elements.list.addEventListener('mousedown', mousedownFn);
            state.elements.list.addEventListener('mouseup', mouseupFn);
            state.elements.list.addEventListener('touchstart', mousedownFn);
            state.elements.list.addEventListener('touchend', mouseupFn);
        };


        const init = () => {
            prev = state.elements.buttons.prev;
            next = state.elements.buttons.next;
            play = state.elements.buttons.play;
            points = state.elements.points;
            slides = state.elements.list;

            return {
                click: clickEvents,
                interval: intervalEvents,
                swipes: swipesEvents,
            };
        };
        return {
            init,
            destroy(){
                prev.removeEventListener('click', prevFn);
                next.removeEventListener('click', nextFn);
                play.removeEventListener('click', playFn);
                points.container.removeEventListener('click', pointsFn);

                intervalEvents.stop();

                prev = null;
                next = null;
                timer = null;
                play = null;
                points = null;
                slides = null;

                prevFn = null;
                nextFn = null;
                playFn = null;
                pointsFn = null;  
                mousedownFn = null;
                mouseupFn = null;      
            },
        };
    } ());

    const getStep = (index) => {
        return index - state.numberOfSlides * (Math.floor(index / state.numberOfSlides)
        )
    };
    const prevStep = () => getStep(state.decreaseIndex());
    const nextStep = () => getStep(state.increaseIndex());
    const getCurrentStep = () => getStep(state.getIndex());
    const moveTo = (index) => getStep(state.setIndex(index));

    const render = (action = () => {}) => {
        const prevIndex = getCurrentStep();
        action();
        const currentIndex = getCurrentStep();

        renderSlide(prevIndex, currentIndex);
        renderPoints(prevIndex, currentIndex);
    }

    const renderSlide = (prevIndex, currentIndex) => {
        state.elements.items[prevIndex].style.opacity = 0; 
        state.elements.items[currentIndex].style.opacity = 1; 
    };

    const renderPoints = (prevIndex, currentIndex) => {
        state.elements.points.items[prevIndex].classList.remove('active');
        state.elements.points.items[currentIndex].classList.add('active')
    }

    const renderPlay = (mode) => {
        const iconTag = state.elements.buttons.play.children[0];

        iconTag.classList.toggle('pause');
        iconTag.classList.toggle('play');
    }

    const init = (elements, options = { duration: state.duration}) => {
        state.setElements(elements);
        state.initElements(elements);
        state.setDuration(options.duration);
        state.setNumberOfSlides();


        
        const eventsInstance = events.init();

        render();

        // renderSlide();
        // renderPoints();

        eventsInstance.click.onPrev(() => {
            render(prevStep);
        });

        eventsInstance.click.onNext(() => {
            render(nextStep);
        });

        eventsInstance.click.onPlay((mode) => {
            if(mode === 'pause') {
                eventsInstance.interval.stop();
            } else {
                 eventsInstance.interval.start(() => {
                render(nextStep);
            },  state.duration);
            }
            
            renderPlay(mode);

        });
        eventsInstance.click.onPoint((index) => {
            render(() => moveTo(index));
        });

        eventsInstance.interval.start(() => {
            render(nextStep);
        }, state.duration);

        eventsInstance.swipes({
            toLeft: () => render(prevStep),
            toRight: () => render(nextStep),
        });
        
        
    };
    return {
        init,
        destroy() {
            events.destroy();
        }
    }
    
    
}());