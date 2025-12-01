const slider = (function(){
    let currentIndex = 0;

    const prev = document.getElementById("slider-prev")
    const next = document.getElementById("slider-next");
    
    const items = document.querySelectorAll(".slider__item")

    prev.addEventListener('click', () => {
        items[currentIndex].style.opacity = 0; 
        --currentIndex;
        items[currentIndex].style.opacity = 1;
    })
    next.addEventListener('click', () => {
        items[currentIndex].style.opacity = 0; 
        ++currentIndex;
        items[currentIndex].style.opacity = 1;
        
    })
    const init = () => {

    };
    return {
        init,
    }
    
    
}());