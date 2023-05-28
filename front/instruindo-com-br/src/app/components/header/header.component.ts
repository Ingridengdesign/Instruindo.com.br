import { Component, ViewChild, OnInit, AfterViewInit  } from '@angular/core';
import { MatMenuTrigger } from '@angular/material/menu';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit, AfterViewInit {

  @ViewChild(MatMenuTrigger)
  trigger!: MatMenuTrigger;

  someMethod() {
    this.trigger.openMenu();
  }

  showSearchBar: boolean = true;

  isHomePage: boolean = true;
  isSearchPage: boolean = true;
  searchQuery?: string;

  constructor(private route: ActivatedRoute, private router: Router) { }

  ngOnInit() {

    this.isHomePage = true;
    this.isSearchPage = true;
  }

  ngAfterViewInit() {
    setTimeout(() => {
      this.route.url.subscribe(urlSegments => {
        const currentPage = urlSegments[0]?.path;

        this.isHomePage = (currentPage === '');
        this.isSearchPage = (currentPage === 'search');
      });
    });
  }


}
