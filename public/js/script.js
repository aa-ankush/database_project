(() => {
  'use strict'

  // Fetch all the forms we want to apply custom Bootstrap validation styles to
  const forms = document.querySelectorAll('.needs-validation')

  // Loop over them and prevent submission
  Array.from(forms).forEach(form => {
    form.addEventListener('submit', event => {
      if (!form.checkValidity()) {
        event.preventDefault()
        event.stopPropagation()
      }

      form.classList.add('was-validated')
    }, false)
  })

  const filterForm = document.querySelector('#listing-filter-form')
  const listingItems = document.querySelectorAll('.listing-item')
  const resultsCount = document.querySelector('#listing-results-count')

  if (filterForm && listingItems.length) {
    const searchInput = filterForm.querySelector('#searchTerm')
    const countryInput = filterForm.querySelector('#countryFilter')
    const priceInput = filterForm.querySelector('#priceFilter')
    const urlParams = new URLSearchParams(window.location.search)
    const countryFromUrl = urlParams.get('country')

    if (countryInput && countryFromUrl) {
      countryInput.value = countryFromUrl
    }

    const applyFilters = () => {
      const searchValue = searchInput.value.trim().toLowerCase()
      const countryValue = countryInput.value.trim().toLowerCase()
      const maxPrice = Number(priceInput.value)
      let visibleCount = 0

      listingItems.forEach(item => {
        const title = item.dataset.title || ''
        const destination = item.dataset.destination || ''
        const location = item.dataset.location || ''
        const country = item.dataset.country || ''
        const price = Number(item.dataset.price || 0)

        const matchesSearch =
          !searchValue ||
          title.includes(searchValue) ||
          destination.includes(searchValue) ||
          location.includes(searchValue) ||
          country.includes(searchValue)

        const matchesCountry = !countryValue || country === countryValue
        const matchesPrice = !priceInput.value || price <= maxPrice
        const isVisible = matchesSearch && matchesCountry && matchesPrice

        item.style.display = isVisible ? '' : 'none'
        if (isVisible) visibleCount += 1
      })

      if (resultsCount) {
        resultsCount.textContent = visibleCount
      }
    }

    filterForm.addEventListener('submit', event => {
      event.preventDefault()
      applyFilters()
    })

    filterForm.addEventListener('reset', () => {
      window.setTimeout(applyFilters, 0)
    })

    ;[searchInput, countryInput, priceInput].forEach(input => {
      input.addEventListener('input', applyFilters)
      input.addEventListener('change', applyFilters)
    })

    applyFilters()
  }

  const blogSearchForm = document.querySelector('#blog-search-form')
  const blogSearchInput = document.querySelector('#blogSearch')
  const blogCards = document.querySelectorAll('.blog-card')
  const blogResultsCount = document.querySelector('#blog-results-count')

  if (blogSearchForm && blogSearchInput && blogCards.length) {
    const applyBlogSearch = () => {
      const searchValue = blogSearchInput.value.trim().toLowerCase()
      let visibleCount = 0

      blogCards.forEach(card => {
        const title = card.dataset.title || ''
        const summary = card.dataset.summary || ''
        const category = card.dataset.category || ''

        const isVisible =
          !searchValue ||
          title.includes(searchValue) ||
          summary.includes(searchValue) ||
          category.includes(searchValue)

        card.style.display = isVisible ? '' : 'none'
        if (isVisible) visibleCount += 1
      })

      if (blogResultsCount) {
        blogResultsCount.textContent = visibleCount
      }
    }

    blogSearchForm.addEventListener('submit', event => {
      event.preventDefault()
      applyBlogSearch()
      const archiveSection = document.querySelector('#blog-archive')
      if (archiveSection) {
        archiveSection.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    })

    blogSearchInput.addEventListener('input', applyBlogSearch)
    applyBlogSearch()
  }
})()
