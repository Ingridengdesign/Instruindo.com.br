import { Component } from '@angular/core';

@Component({
  selector: 'app-signup2',
  templateUrl: './signup2.component.html',
  styleUrls: ['./signup2.component.css', './../pages.css']
})
export class Signup2Component {

  userType: string;
  studentType: string;
  selectedOption: string;
  educationLevel: string;

  constructor() {
    this.userType = '';
    this.studentType = '';
    this.selectedOption = '';
    this.educationLevel = '';
  }

}
