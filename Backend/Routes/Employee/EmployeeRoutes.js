const express = require("express");
const router = express.Router();
const Employee = require("../../Controller/Employee/EmployeeController");


router.get("/", Employee.getAllEmployees);    
router.post("/", Employee.addEmployee);        
router.get("/:id", Employee.getById);          
router.put("/:id", Employee.updateEmployee);   
router.delete("/:id", Employee.deleteEmployee);

module.exports = router;
